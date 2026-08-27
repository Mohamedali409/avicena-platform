import {
  deleteCache,
  getCache,
  setCache,
  invalidatePattern,
} from "../../../infrastructure/redis/cache.service.js";
import {
  appointmentsBooked,
  appointmentsCancelled,
} from "../../../infrastructure/monitoring/metrics.service.js";
import {
  parsePagination,
  paginatedResponse,
} from "../../../shared/utils/pagination.js";
import { uploadImage } from "../../../infrastructure/storage/cloudinary.service.js";
import ApiError from "../../../shared/utils/ApiError.js";
import * as userRepository from "../user.repository.js";
import * as doctorRepository from "../../doctors/doctor.repository.js";
import * as notificationService from "../../notifications/notification.service.js";
import { emitNotification } from "../../../infrastructure/socket/socket.server.js";
import * as appointmentRepository from "../../appointments/appointment.repository.js";
import * as reportRepository from "../../report/report.repository.js";
import * as consultationRepository from "../../consultations/consultation.repository.js";
import {
  addSlot,
  isSlotTaken,
  removeSlot,
} from "../../../shared/utils/slots.utils.js";
import {
  sendAppointmentEmail,
  sendConsultationEmail,
} from "../../../infrastructure/mail/mail.service.js";

const CACHE_TTL = 120;

// ──── Profile ───────────────────────────────────────────
const getProfile = async (userId) => {
  const cached = await getCache(`user:${userId}:profile`);

  if (cached) return cached;

  const user = await userRepository.getUserById(userId);
  if (!user) throw new ApiError("User not found", 404);

  await setCache(`user:${userId}:profile`, user, CACHE_TTL);
  return user;
};

const updateProfile = async (userId, body, imageFile) => {
  const { name, phone, address, gender, dob, nationality, nationalId } = body;

  if (!name || !phone || !gender || !dob || !nationality || !nationalId) {
    throw new ApiError("All file is required", 400);
  }
  if (String(nationalId).length !== 14) {
    throw new ApiError("The national id must be bigger than 14 number", 400);
  }
  const duplicate = await userRepository.findByNationalId(nationalId);
  if (duplicate && duplicate._id.toString() !== userId)
    throw new ApiError("The national id is duplicated", 409);

  const update = {
    name,
    phone,
    gender,
    dob,
    nationalId,
    nationality,
    address: typeof address === "string" ? JSON.parse(address) : address,
  };

  // Stored locally under uploads/ and served from /uploads (Cloudinary creds
  // are not configured; this works out of the box).
  if (imageFile) update.image = `/uploads/${imageFile.filename}`;

  await userRepository.updateUserById(userId, update);
  await deleteCache(`user:${userId}:profile`);
};

// ──── Appointment ───────────────────────────────────────────

const bookAppointment = async (
  userId,
  { docId, slotDate, slotTime, type },
) => {
  const visitType = type === "consultation" ? "consultation" : "examination";
  if (!docId) {
    throw new ApiError("Doctor id is required", 400);
  }

  if (!slotDate) {
    throw new ApiError("Please choose a date", 400);
  }

  if (!slotTime) {
    throw new ApiError("Please choose a time", 400);
  }

  // منع الحجز في الماضي
  const appointmentDate = new Date(slotDate);
  const today = new Date();

  appointmentDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  if (appointmentDate < today) {
    throw new ApiError("Cannot book an appointment in the past", 400);
  }

  const doctor = await doctorRepository.findDoctorById(docId);

  if (!doctor) {
    throw new ApiError("Doctor not found", 404);
  }

  if (!doctor.available) {
    throw new ApiError("Doctor is not available now", 400);
  }

  if (isSlotTaken(doctor.slots_booked, slotDate, slotTime)) {
    throw new ApiError("This time slot is already booked", 409);
  }

  const user = await userRepository.getUserById(userId);

  if (!user) {
    throw new ApiError("User not found", 404);
  }

  // منع المريض من حجز نفس اليوم والوقت مع دكتور آخر
  const conflict = await appointmentRepository.findConflictingAppointment(
    userId,
    slotDate,
    slotTime,
  );
  if (conflict)
    throw new ApiError("لديك حجز بالفعل في نفس اليوم والوقت مع دكتور آخر", 409);

  const docData = doctor.toObject();

  delete docData.slots_booked;
  delete docData.password;
  delete docData.confirmPassword;

  // Create the appointment FIRST — the unique partial index on
  // (docId, slotDate, slotTime) is the atomic guard against a race where two
  // patients book the same slot at once. The loser gets a duplicate-key error.
  const amount =
    visitType === "consultation"
      ? (doctor.consultation_fees ?? doctor.fees)
      : doctor.fees;

  let appointment;
  try {
    appointment = await appointmentRepository.createAppointment({
      userId,
      docId,
      userData: user,
      docData,
      slotDate,
      slotTime,
      type: visitType,
      amount,
    });
  } catch (err) {
    if (err?.code === 11000) {
      throw new ApiError("This time slot is already booked", 409);
    }
    throw err;
  }

  // Only after the booking is persisted do we reserve the slot on the doctor.
  const slots_booked = addSlot(doctor.slots_booked, slotDate, slotTime);
  await doctorRepository.findDoctorAndUpdate(docId, {
    slots_booked,
  });

  appointmentsBooked.inc();

  // Bust the patient's cached appointment pages so the new booking shows up
  // immediately instead of after the cache TTL expires.
  await invalidatePattern(`user:${userId}:appointments:*`).catch(() => {});

  sendAppointmentEmail(user.email, user.name, appointment, docData).catch(
    console.error,
  );

  // Notify the doctor of the new booking (in-app + live socket push).
  notificationService
    .createNotification({
      recipientId: docId,
      recipientType: "doctor",
      type: "appointment",
      title: "حجز جديد",
      message: `حجز ${
        visitType === "consultation" ? "استشارة" : "كشف"
      } جديد من ${user.name} — ${slotDate} ${slotTime}`,
      data: { appointmentId: appointment._id, slotDate, slotTime },
    })
    .then((notif) => emitNotification(docId, notif))
    .catch(console.error);

  return appointment;
};

const listAppointment = async (userId, query = {}) => {
  const { page, limit, skip } = parsePagination(query);

  // No caching here — appointments change on every booking/cancel, and a stale
  // cache made a just-booked appointment invisible for up to CACHE_TTL. This
  // list is small and per-user, so always read fresh.
  const [appointments, total] =
    await appointmentRepository.findAllAppointmentByUserIdPaginated(
      userId,
      skip,
      limit,
    );

  return paginatedResponse(appointments, total, page, limit);
};

const cancelAppointment = async (userId, appointmentId) => {
  const appointment =
    await appointmentRepository.findAppointmentById(appointmentId);
  if (!appointment) throw new ApiError("The appointment not found", 404);
  if (appointment.userId.toString() !== userId)
    throw new ApiError(" not autrizeded to canceled the appointment", 403);
  if (appointment.cancelled)
    throw new ApiError("the appointment is canceled before", 400);

  await appointmentRepository.findAppointmentByIdAndUpdate(appointment, {
    cancelled: true,
  });

  const doctor = await doctorRepository.findDoctorById(appointment.docId);
  const slots_booked = removeSlot(
    doctor.slots_booked,
    appointment.slotDate,
    appointment.slotTime,
  );
  await doctorRepository.findDoctorAndUpdate(appointment.docId, {
    slots_booked,
  });

  // Paginated keys look like `user:<id>:appointments:<page>:<limit>` — a plain
  // deleteCache of the base key never matched them, so clear by pattern.
  await invalidatePattern(`user:${userId}:appointments:*`).catch(() => {});

  // Notify the doctor that the patient cancelled.
  notificationService
    .createNotification({
      recipientId: appointment.docId,
      recipientType: "doctor",
      type: "appointment",
      title: "تم إلغاء موعد",
      message: `ألغى ${appointment.userData?.name ?? "المريض"} موعده — ${appointment.slotDate} ${appointment.slotTime}`,
      data: { appointmentId },
    })
    .then((n) => emitNotification(appointment.docId.toString(), n))
    .catch(console.error);
};

// ──── Report ───────────────────────────────────────────
const getReport = async (userId) => {
  const cached = await getCache(`user:${userId}:report`);
  if (cached) return cached;

  const reports = await reportRepository.findReportByUserId(userId);
  await setCache(`user:${userId}:report`, reports, CACHE_TTL);

  return reports;
};

// ──── consultations ───────────────────────────────────────────
const getAllConsultations = async (userId) => {
  const cached = await getCache(`user:${userId}:consultations`);
  if (cached) return cached;

  const consultations =
    await consultationRepository.findAllConsultationsByUserId(userId);

  await setCache(`user:${userId}:consultations`, consultations, CACHE_TTL);
  return consultations;
};

const getConsultation = async (userId, { appointmentId, docId }) => {
  const cache = await getCache(`user:${userId}:consultation:${appointmentId}`);
  if (cache) return cache;

  const data = await consultationRepository.getConsultation(
    appointmentId,
    docId,
    userId,
  );
  if (!data)
    throw new ApiError("the doctor not selected consultation time", 404);

  await setCache(
    `user:${userId}:consultation:${appointmentId}`,
    data,
    CACHE_TTL,
  );
  return data;
};

const updateConsultationTime = async (
  userId,
  { consultationId, consultTime },
) => {
  const consultation = await consultationRepository.findById(consultationId);
  if (!consultation) throw new ApiError("consultation not found", 404);
  if (consultation.userId.toString() !== userId) {
    throw new ApiError("not authrizred", 403);
  }
  const { consultDay, docId } = consultation;
  const doctor = await doctorRepository.findDoctorById(docId);

  if (isSlotTaken(doctor.slots_booked, consultDay, consultTime)) {
    throw new ApiError("This time not avalibaily", 400);
  }

  const appointmentConflict = await appointmentRepository.getAppointment(
    docId,
    consultDay,
    consultTime,
  );

  if (appointmentConflict)
    throw new ApiError(
      "This time is booked for anther time , please choose anther time",
      400,
    );

  const consultationConflict =
    await consultationRepository.getConsultationConflict(
      docId,
      consultDay,
      consultTime,
      consultationId,
    );

  if (consultationConflict)
    throw new ApiError("This time is booked, please choose anther time", 400);

  const slots_booked = addSlot(doctor.slots_booked, consultDay, consultTime);
  await doctorRepository.findDoctorAndUpdate(docId, { slots_booked });
  await consultationRepository.findConsultationAndUpdate(
    consultationId,
    consultTime,
  );

  queueConsultationEmail(
    consultation.userData.email,
    consultation.userData.name,
    consultation.docData,
    consultDay,
    consultTime,
    consultation.notes,
  ).catch(console.error);
};

const cancelConsultation = async (userId, { consultationId, docId }) => {
  const consultation = await consultationRepository.findById(consultationId);
  if (!consultation)
    throw new ApiError(
      "This Consultation Is Booked, please choose anther Time",
      400,
    );
  if (
    !consultation.userId.equals(userId) ||
    !consultation.docId.equals(docId)
  ) {
    throw new ApiError("not authrization to choose time", 403);
  }

  const cancelled = true;
  await consultationRepository.findConsultationAndUpdate(
    consultation,
    cancelled,
  );

  const doctor = await doctorRepository.findDoctorById(docId);
  const slots_booked = removeSlot(
    doctor.slots_booked,
    consultation.consultDay,
    consultation.consultTime,
  );
  await doctorRepository.findDoctorAndUpdate(docId, { slots_booked });

  await deleteCache(`user:${userId}:consultations`);
};

// ──── Dashboard stats ───────────────────────────────────────────
const getUserStats = async (userId) => {
  const cached = await getCache(`user:${userId}:stats`);
  if (cached) return cached;

  const [appointments, reports, consultations] = await Promise.all([
    appointmentRepository.getAppointmentCountDocumentsByUserId(userId),
    reportRepository.getReportCountDocumentsByUserId(userId),
    consultationRepository.getConsultationCountDocumentsByUserId(userId),
  ]);

  const stats = { appointments, reports, consultations };
  await setCache(`user:${userId}:stats`, stats, CACHE_TTL);
  return stats;
};

export {
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  getReport,
  getAllConsultations,
  getConsultation,
  updateConsultationTime,
  cancelConsultation,
  getUserStats,
};
