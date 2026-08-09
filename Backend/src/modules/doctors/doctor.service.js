import {
  deleteReportVectors,
  indexReport,
} from "../../infrastructure/ai/rag.service.js";
import {
  deleteCache,
  getCache,
  setCache,
} from "../../infrastructure/redis/cache.service.js";
import * as doctorRepository from "./doctor.repository.js";
import * as appointmentRepository from "../appointments/appointment.repository.js";

import * as consultationRepository from "../consultations/consultation.repository.js";

import * as reportRepository from "../report/report.repository.js";
import ApiError from "../../shared/utils/ApiError.js";
import { removeSlot, generateDaySlots } from "../../shared/utils/slots.utils.js";
import { sendReportEmail } from "../../infrastructure/mail/mail.service.js";
import * as notificationService from "../notifications/notification.service.js";
import { emitNotification } from "../../infrastructure/socket/socket.server.js";

// Notify a patient (in-app + live socket push). Best-effort — never blocks.
const notifyPatient = (recipientId, type, title, message, data = {}) =>
  notificationService
    .createNotification({
      recipientId,
      recipientType: "user",
      type,
      title,
      message,
      data,
    })
    .then((n) => emitNotification(recipientId.toString(), n))
    .catch(console.error);

const doctorName = (appointment) =>
  appointment?.docData?.name || appointment?.docData?.doctorName || "الطبيب";
const TTL = 120;

// ── Public ────────────────────────────────────────────
const getDoctorList = async () => {
  const cached = await getCache("doctors:list");
  if (cached) return cached;
  const doctors = await doctorRepository.findDoctorActive();
  await setCache("doctors:list", doctors, 60);
  return doctors;
};

// ── Available booking slots (public) ──────────────────
// Returns the free "HH:MM" slots for a doctor on a given date so the patient
// can pick one before calling POST /api/user/appointments. Booked slots come
// from doctor.slots_booked[date]; for today, already-passed times are dropped.
const getAvailableSlots = async (docId, date) => {
  if (!date) throw new ApiError("Please provide a date", 400);

  const doctor = await doctorRepository.findDoctorById(docId);
  if (!doctor) throw new ApiError("Doctor not found", 404);

  const { from = 9, to = 16, booking_period = 15 } = doctor.start_booked || {};
  const allSlots = generateDaySlots(from, to, booking_period);
  const booked = doctor.slots_booked?.[date] || [];

  let available = allSlots.filter((t) => !booked.includes(t));

  // Drop past times when the requested date is today.
  const now = new Date();
  if (new Date(date).toDateString() === now.toDateString()) {
    const nowMins = now.getHours() * 60 + now.getMinutes();
    available = available.filter((t) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m > nowMins;
    });
  }

  return {
    date,
    available,
    booked,
    working: { from, to, booking_period },
    doctorAvailable: doctor.available,
  };
};

// ── Profile ───────────────────────────────────────────
const getProfile = async (docId) => {
  const cached = await getCache(`doctor:${docId}:profile`);
  if (cached) return cached;
  const doctor = await doctorRepository.findDoctorById(docId);
  await setCache(`doctor:${docId}:profile`, doctor, TTL);
  return doctor;
};

const updateProfile = async (
  docId,
  {
    fees,
    consultation_fees,
    address,
    available,
    phone,
    start_booked,
    doctorName,
    specialization,
    degree,
    expertise,
    about,
  },
  imageFile,
) => {
  // Only include provided fields (undefined ones are skipped by Mongoose) so
  // a partial form never wipes the rest of the profile.
  const update = {
    fees,
    consultation_fees,
    available,
    phone,
    doctorName,
    specialization,
    degree,
    expertise,
    about,
    address: typeof address === "string" ? JSON.parse(address) : address,
    start_booked:
      typeof start_booked === "string"
        ? JSON.parse(start_booked)
        : start_booked,
  };

  // Avatar stored locally under uploads/ and served from /uploads.
  if (imageFile) update.image = `/uploads/${imageFile.filename}`;

  await doctorRepository.findDoctorAndUpdate(docId, update);
  await deleteCache(`doctor:${docId}:profile`);
  // Public listing is cached — clear it so the doctor's page reflects changes.
  await deleteCache("doctors:list");
};

// ── Appointments ──────────────────────────────────────
const getAppointments = async (docId) => {
  const cached = await getCache(`doctor:${docId}:appointment`);
  if (cached) return cached;
  const appointments =
    await appointmentRepository.findAppointmentByDoctorId(docId);

  await setCache(`doctor:${docId}:appointment`, appointments, TTL);
  return appointments;
};

const completeAppointment = async (docId, appointmentId) => {
  const appointment = await appointmentRepository.findById(appointmentId);
  if (!appointment || appointment.docId.toString() !== docId)
    throw new ApiError("Not Authorization", 403);

  await appointmentRepository.completeAppointment(appointmentId);

  const slots = removeSlot(
    (await doctorRepository.findDoctorById(docId)).slots_booked,
    appointment.slotDate,
    appointment.slotTime,
  );
  await doctorRepository.findDoctorAndUpdate(docId, { slots_booked: slots });
  await deleteCache(`doctor:${docId}:appointments`);

  notifyPatient(
    appointment.userId,
    "appointment",
    "اكتمل موعدك",
    `تم إكمال موعدك مع ${doctorName(appointment)} — ${appointment.slotDate} ${appointment.slotTime}`,
    { appointmentId },
  );
};

const cancelAppointment = async (docId, appointmentId) => {
  const appointment =
    await appointmentRepository.findAppointmentById(appointmentId);
  if (!appointment || appointment.docId.toString() !== docId)
    throw new ApiError("Not Authorization", 403);

  await appointmentRepository.cancelAppointment(appointmentId);
  const slots = removeSlot(
    (await doctorRepository.findDoctorById(docId)).slots_booked,
    appointment.slotDate,
    appointment.slotTime,
  );
  await doctorRepository.findDoctorAndUpdate(docId, { slots_booked: slots });
  await deleteCache(`doctor:${docId}:appointments`);

  notifyPatient(
    appointment.userId,
    "appointment",
    "تم إلغاء موعدك",
    `ألغى ${doctorName(appointment)} موعدك بتاريخ ${appointment.slotDate} الساعة ${appointment.slotTime}`,
    { appointmentId },
  );
};

// ── Reports ───────────────────────────────────────────
const addReport = async (docId, body) => {
  const {
    appointmentId,
    complaint,
    examination,
    diagnosis,
    treatment,
    notes,
    nextVisit,
  } = body;

  if (!complaint || !examination || !diagnosis || !treatment)
    throw new ApiError("All filed is required", 400);

  const appointment = await appointmentRepository.findById(appointmentId);
  if (!appointment) throw new ApiError("The appointment not found", 404);
  if (!appointment.isCompleted || appointment.cancelled)
    throw new ApiError(
      "You cant write this report not completed or canceled",
      400,
    );

  const todayVisit = new Date(appointment.slotDate);
  if (nextVisit && new Date(nextVisit) <= todayVisit) {
    throw new ApiError("the new visit must be before today visit", 400);
  }
  const report = await reportRepository.createReport({
    complaint,
    examination,
    diagnosis,
    notes,
    nextVisit,
    treatment: Array.isArray(treatment) ? treatment : JSON.parse(treatment),
    userId: appointment.userId,
    docId: appointment.docId,
    userData: appointment.userData,
    docData: appointment.docData,
    appointmentData: appointment,
    appointmentId,
  });

  try {
    await indexReport(report);
  } catch (err) {
    console.error("Failed to index report:", err);
  }

  sendReportEmail(appointment.userData.email, report).catch(console.error);

  notifyPatient(
    appointment.userId,
    "report",
    "تقريرك الطبي جاهز",
    `أضاف ${doctorName(appointment)} تقريرك الطبي — يمكنك الاطلاع عليه الآن`,
    { reportId: report._id, appointmentId },
  );

  return report;
};

const getAllReports = async (docId) => {
  const cached = await getCache(`doctor:${docId}:reports`);
  if (cached) return cached;

  const reports = await reportRepository.getReportWithDoctor(docId);
  await setCache(`doctor:${docId}:reports`, reports, TTL);
  return reports;
};

const getUserReports = async (docId, userId) => {
  const cached = await getCache(`doctor:${docId}:user:${userId}::reports`);
  if (cached) return cached;
  const reports = await reportRepository.getReportWithDoctorAndUser(
    docId,
    userId,
  );
  await setCache(`doctor:${docId}:user:${userId}::reports`, reports, TTL);
  return reports;
};

const editReport = async (docId, reportId, body) => {
  const report = await reportRepository.getReportById(reportId);
  if (!report) throw new ApiError("The report not found", 404);
  if (report.docId.toString() !== docId)
    throw new ApiError("Not Authorization for you", 403);

  const { complaint, examination, diagnosis, treatment, notes, nextVisit } =
    body;

  const updatedReport = await reportRepository.updateReport(reportId, {
    complaint,
    examination,
    diagnosis,
    treatment,
    notes,
    nextVisit,
  });

  try {
    await deleteReportVectors(reportId);
    await indexReport(updatedReport);
  } catch (err) {
    console.error("Failed to reindex report:", err);
  }

  await deleteCache(`doctor:${docId}:reports`);
};

const deleteReport = async (docId, reportId) => {
  const report = await reportRepository.getReportById(reportId);

  if (!report) {
    throw new ApiError("The report not found", 404);
  }

  if (report.docId.toString() !== docId) {
    throw new ApiError("Not Authorization for you", 403);
  }

  await reportRepository.removeReport(reportId);

  try {
    await deleteReportVectors(reportId);
  } catch (err) {
    console.error("Failed to delete vectors:", err);
  }

  await deleteCache(`doctor:${docId}:reports`);
  await deleteCache(`doctor:${docId}:user:${report.userId}:reports`);
};

// ── Consultations ─────────────────────────────────────
const createConsultation = async (docId, body) => {
  const { userId, consultDay, consultTime, notes, appointmentId, amount } = body;

  if (!consultDay) throw new ApiError("Please select consultation day", 400);
  if (!consultTime) throw new ApiError("Please select consultation time", 400);

  const appointment =
    await appointmentRepository.findAppointmentById(appointmentId);

  if (!appointment) throw new ApiError("This time not found ", 404);
  if (
    appointment.docId.toString() !== docId ||
    appointment.userId.toString() !== userId
  )
    throw new ApiError("This time not avilabily to this doctor or user", 400);

  if (!appointment.isCompleted)
    throw new ApiError("This appointment not completed yet", 400);

  if (appointment.cancelled)
    throw new ApiError("This appointment is cancelled", 400);

  const [appDay, apptMonth, apptYear] = appointment.slotDate.split("-");
  const appointmentDate = new Date(`${apptYear}-${apptMonth}-${appDay}`);

  if (new Date(consultDay) <= appointmentDate)
    throw new ApiError("The consultation day must be After appointment day");

  const consultation = await consultationRepository.createConsultation({
    userId,
    docId,
    consultDay,
    consultTime,
    notes,
    appointmentId,
    amount,
    appointmentData: appointment,
    userData: appointment.userData,
    docData: appointment.docData,
  });

  notifyPatient(
    userId,
    "consultation",
    "تم تحديد موعد استشارة",
    `حدّد ${doctorName(appointment)} موعد استشارتك يوم ${consultDay} الساعة ${consultTime}`,
    { consultationId: consultation._id },
  );

  return consultation;
};

const getConsultations = async (docId) => {
  const cached = await getCache(`doctor"${docId}:consultations`);
  if (cached) return cached;

  const consultations =
    await consultationRepository.getDoctorConsultations(docId);

  await setCache(`doctor:${docId}:consultations`, consultations, TTL);
  return consultations;
};

const completeConsultation = async (docId, { consultationId, userId }) => {
  const consultation = await consultationRepository.findById(consultationId);
  if (
    !consultation ||
    !consultation.docId.equals(docId) ||
    !consultation.userId.equals(userId)
  )
    throw new ApiError("Not Authorization for you", 403);

  await consultationRepository.completeConsultation(consultationId);
};

const cancelConsultation = async (docId, { consultationId, userId }) => {
  const consultation = await consultationRepository.findById(consultationId);
  if (
    !consultation ||
    !consultation.docId.equals(docId) ||
    !consultation.userId.equals(userId)
  )
    throw new ApiError("Not Authorization for you", 403);

  await consultationRepository.cancelConsultation(consultationId);
};

// ── Dashboard ─────────────────────────────────────────
const getDashboard = async (docId) => {
  const cached = await getCache(`doctor:${docId}:dashboard`);
  if (cached) return cached;

  const [appointments, consultations] = await Promise.all([
    appointmentRepository.findAppointmentByDoctorId(docId),
    consultationRepository.getDoctorConsultations(docId),
  ]);

  const earnings_appointments = appointments
    .filter((a) => a.isCompleted || a.payment)
    .reduce((sum, a) => sum + a.amount, 0);

  const earnings_consultations = consultations
    .filter((c) => c.isCompleted || c.payment)
    .reduce((sum, c) => sum + c.amount, 0);

  const uniquePatients = [
    ...new Set(appointments.map((a) => a.userId.toString())),
  ];
  const uniqueConsultationsPatients = [
    ...new Set(consultations.map((c) => c.userId.toString())),
  ];

  const dashboard = {
    earnings_appointments,
    earnings_consultations,
    appointments: appointments.length,
    patients: uniquePatients.length,
    consultations_patients: uniqueConsultationsPatients.length,
    lastAppointments: [...appointments].reverse().slice(0, 3),
    lastConsultations: [...consultations].reverse().slice(0, 3),
  };

  await setCache(`doctor:${docId}:dashboard`, dashboard, TTL);
  return dashboard;
};

// ── Search ─────────────────────────────────────────────

const searchPatients = async (docId, q) => {
  if (!q) throw new ApiError("The search word required", 400);
  const appointments = await appointmentRepository.findUserByQuery(docId, q);

  const users = await appointments.map((a) => a.userData);
  return Array.from(new Map(users.map((u) => [u._id || u.phone, u])).values());
};

// ── Slots ─────────────────────────────────────────────
const clearDoctorSlots = async (docId) => {
  await doctorRepository.clearSlots(docId);
};

const getPatientStats = async (userId) => {
  const [userAppointments, userReports] = await Promise.all([
    appointmentRepository.getCountDocumentsByUserId(userId),
    reportRepository.getCountDocumentsByUserId({ userId }),
  ]);

  return { appointments: userAppointments, reports: userReports };
};

// ── Slots ─────────────────────────────────────────────

export {
  getDoctorList,
  getAvailableSlots,
  getProfile,
  updateProfile,
  getAppointments,
  completeAppointment,
  cancelAppointment,
  addReport,
  getAllReports,
  getUserReports,
  editReport,
  deleteReport,
  createConsultation,
  getConsultations,
  completeConsultation,
  cancelConsultation,
  getDashboard,
  searchPatients,
  clearDoctorSlots,
  getPatientStats,
};
