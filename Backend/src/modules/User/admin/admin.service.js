import * as userRepository from "../user.repository.js";
import * as doctorRepository from "../../doctors/doctor.repository.js";
import * as appointmentRepository from "../../appointments/appointment.repository.js";
import * as consultationRepository from "../../consultations/consultation.repository.js";
import * as reportRepository from "../../report/report.repository.js";
import * as labRepository from "../../labs/labs.repository.js";
import * as pharmaciesRepository from "../../pharmacy/pharmacy/pharmacy.repository.js";
import * as orderRepository from "../../pharmacy/order/order.repository.js";
import ApiError from "../../../shared/utils/ApiError.js";
import { uploadImage } from "../../../infrastructure/storage/cloudinary.service.js";
import { removeSlot } from "../../../shared/utils/slots.utils.js";
import validator from "validator";
import bcrypt from "bcryptjs";
import { deleteCache } from "../../../infrastructure/redis/cache.service.js";
const hashPassword = async (plain) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
};

const parseMaybeJson = (value, fallback) => {
  if (value == null) return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};
// ── Dashboard ─────────────────────────────────────────
const getDashboard = async () => {
  const [
    doctors,
    users,
    appointments,
    consultations,
    reports,
    labs,
    pharmacies,
    pharmacyOrders,
  ] = await Promise.all([
    doctorRepository.getDoctorCountDocuments(),
    userRepository.getUserCountDocuments(),
    appointmentRepository.getAppointmentCountDocuments(),
    consultationRepository.getConsultationCountDocuments(),
    reportRepository.getReportCountDocuments(),
    labRepository.getLabCountDocuments(),
    pharmaciesRepository.getPharmacyCountDocuments(),
    orderRepository.getOrderCountDocuments(),
  ]);

  const [lastAppointment, lastConsultation] = await Promise.all([
    appointmentRepository.getLastAppointment(),
    consultationRepository.lastConsultation(),
  ]);

  return {
    doctors,
    users,
    appointments,
    consultations,
    reports,
    labs,
    pharmacies,
    pharmacyOrders,
    lastAppointment,
    lastConsultation,
  };
};

// ── Doctor CRUD ─────────────────────────────────────────
const addDoctor = async (body, imageFile) => {
  const {
    doctorName,
    email,
    password,
    specialization,
    degree,
    expertise,
    about,
    fees,
    address,
    phone,
    start_booked,
    consultation_fees,
  } = body;

  if (
    !doctorName ||
    !email ||
    !password ||
    !specialization ||
    !degree ||
    !expertise ||
    !about ||
    !fees ||
    !address ||
    !phone ||
    !start_booked ||
    !consultation_fees
  ) {
    throw new ApiError("All fields are required", 400);
  }

  if (!validator.isEmail(email)) {
    throw new ApiError("Invalid email", 400);
  }

  if (password.length < 8) {
    throw new ApiError("Password must be at least 8 characters", 400);
  }

  if (!imageFile) {
    throw new ApiError("Doctor image is required", 400);
  }

  const exists = await doctorRepository.findDoctorByEmail(email);

  if (exists) {
    throw new ApiError("Email already exists", 409);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const imageUrl = await uploadImage(imageFile.path, "avicena/doctors");

  await doctorRepository.createDoctor({
    doctorName,
    email,
    password: hashedPassword,
    image: imageUrl,
    specialization,
    degree,
    expertise,
    about,
    fees: Number(fees),
    consultation_fees: Number(consultation_fees),
    phone,
    start_booked:
      typeof start_booked === "string"
        ? JSON.parse(start_booked)
        : start_booked,
    address: typeof address === "string" ? JSON.parse(address) : address,
    date: Date.now(),
  });
};

const getDoctors = async () => {
  const doctors = await doctorRepository.getDoctors();
  return doctors;
};

const removeDoctor = async (docId) => {
  const doc = await doctorRepository.removeDoctor(docId);
  if (!doc) throw new ApiError("This Doctor Not Found", 404);
};

const toggleDoctorAvailability = async (docId) => {
  const doc = await doctorRepository.findDoctorById(docId);
  if (!doc) throw new ApiError("The Doctor Not Found", 404);
  const newDoctorState = await doctorRepository.findDoctorAndUpdate(docId, {
    available: !doc.available,
  });
  await deleteCache("doctors:list");
  return newDoctorState;
};

// Admin edit of a doctor's full profile. Only provided fields are applied.
const editDoctor = async (docId, body, imageFile) => {
  const doc = await doctorRepository.findDoctorById(docId);
  if (!doc) throw new ApiError("This Doctor Not Found", 404);

  const {
    doctorName,
    specialization,
    degree,
    expertise,
    about,
    phone,
    fees,
    consultation_fees,
    address,
    start_booked,
  } = body;

  const update = {};
  if (doctorName != null) update.doctorName = doctorName;
  if (specialization != null) update.specialization = specialization;
  if (degree != null) update.degree = degree;
  if (expertise != null) update.expertise = expertise;
  if (about != null) update.about = about;
  if (phone != null) update.phone = phone;
  if (fees != null) update.fees = Number(fees);
  if (consultation_fees != null)
    update.consultation_fees = Number(consultation_fees);
  if (address != null) update.address = parseMaybeJson(address, undefined);
  if (start_booked != null)
    update.start_booked = parseMaybeJson(start_booked, undefined);
  if (imageFile)
    update.image = await uploadImage(imageFile.path, "avicena/doctors");

  const updated = await doctorRepository.findDoctorAndUpdate(docId, update);
  await deleteCache("doctors:list");
  await deleteCache(`doctor:${docId}:profile`);
  return updated;
};

// Soft delete / restore — flips isActive (findDoctorActive filters on it, so a
// deactivated doctor drops out of the public listing but stays recoverable).
const toggleDoctorStatus = async (docId) => {
  const doc = await doctorRepository.findDoctorById(docId);
  if (!doc) throw new ApiError("The Doctor Not Found", 404);
  const updated = await doctorRepository.findDoctorAndUpdate(docId, {
    isActive: !doc.isActive,
  });
  await deleteCache("doctors:list");
  return updated;
};

// ── Appointments ──────────────────────────────────────
const getAllAppointment = async () => {
  return appointmentRepository.getAppointments();
};

const getUserAppointment = async (userId) => {
  return await appointmentRepository.findAllAppointmentByUserId(userId);
};

const cancelAppointment = async (appointmentId) => {
  const appointment =
    await appointmentRepository.findAppointmentById(appointmentId);
  if (!appointment) throw new ApiError("The Appointment not Found", 404);

  await appointmentRepository.cancelAppointment(appointmentId, {
    cancelled: true,
  });

  const doctor = await doctorRepository.findDoctorById(appointment.docId);
  if (doctor) {
    const slots = removeSlot(
      doctor.slots_booked,
      appointment.slotDate,
      appointment.slotTime,
    );
    return await doctorRepository.findDoctorAndUpdate(appointment.docId, {
      slots_booked: slots,
    });
  }
};

const completeAppointment = async ({ appointmentId, userId, docId }) => {
  const appointment = await appointmentRepository.findById(appointmentId);
  if (!appointment) throw new ApiError("The appointment Not Found", 404);
  if (!appointment.docId.equals(docId) || !appointment.userId.equals(userId)) {
    throw new ApiError("The date is not equals", 400);
  }

  return await appointmentRepository.completeAppointment(appointmentId);
};

// ── Consultations ─────────────────────────────────────

const getAllConsultation = async () => {
  return await consultationRepository.getConsultations();
};

const getUserConsultation = async (userId) => {
  const userConsultation =
    await consultationRepository.findAllConsultationsByUserId(userId);
  return userConsultation;
};

const cancelConsultation = async ({ consultationId, userId, docId }) => {
  const consultation = await consultationRepository.findById(consultationId);
  if (!consultation) throw new ApiError("The Consultation Not Found", 404);
  if (
    !consultation.docId.equals(docId) ||
    !consultation.userId.equals(userId)
  ) {
    throw new ApiError("البيانات غير متطابقة", 400);
  }

  await consultationRepository.cancelConsultation(consultationId);

  const doctor = await doctorRepository.findDoctorById(docId);
  if (doctor && consultation.consultTime) {
    const slots = removeSlot(
      doctor.slots_booked,
      consultation.consultDay,
      consultation.consultTime,
    );
    return await doctorRepository.findDoctorAndUpdate(docId, {
      slots_booked: slots,
    });
  }
};

const completeConsultation = async ({ consultationId, userId, docId }) => {
  const consultation = await consultationRepository.findById(consultationId);
  if (!consultation) throw new ApiError("The Consultation Not Found", 404);
  if (
    !consultation.docId.equals(docId) ||
    !consultation.userId.equals(userId)
  ) {
    throw new ApiError("The date is not equals", 400);
  }

  return await consultationRepository.completeConsultation(consultationId);
};

// ── Reports ───────────────────────────────────────────

const getAllReports = async () => {
  return await reportRepository.getReports();
};

const getUserReports = async (userId) => {
  return await reportRepository.findReportByUserId(userId);
};

const deleteReport = async (reportId) => {
  const report = await reportRepository.removeReport(reportId);
  if (!report) throw new ApiError("The Report Is Not Found", 404);
};

const editReport = async (reportId, body) => {
  const { complaint, examination, diagnosis, treatment, notes, nextVisit } =
    body;

  const report = await reportRepository.getReportById(reportId);
  if (!report) throw new ApiError("The Report Not Found", 404);
  return await reportRepository.updateReport(reportId, {
    complaint,
    examination,
    diagnosis,
    treatment,
    notes,
    nextVisit,
  });
};

// ── Users Management ──────────────────────────────────

const getAllUsers = async () => {
  return await userRepository.getUsers();
};

const searchUsers = async (q) => {
  if (!q) throw new ApiError("The search word is required", 400);

  const appointments = await appointmentRepository.findUserByQuery(q);

  const users = appointments.map((a) => a.userData);
  return Array.from(
    new Map(
      users.map((user) => [user._id || user.nationalId || user.phone, user]),
    ).values(),
  );
};

const toggleUserStatus = async (userId) => {
  const user = await userRepository.getUserById(userId);
  if (!user) throw new ApiError("User Not Found", 404);
  return await userRepository.toggleUserStatus(userId, user.isActive);
};

export {
  getDashboard,
  addDoctor,
  getDoctors,
  removeDoctor,
  toggleDoctorAvailability,
  editDoctor,
  toggleDoctorStatus,
  getAllAppointment,
  getUserAppointment,
  cancelAppointment,
  completeAppointment,
  getAllConsultation,
  getUserConsultation,
  cancelConsultation,
  completeConsultation,
  getAllReports,
  getUserReports,
  deleteReport,
  editReport,
  getAllUsers,
  searchUsers,
  toggleUserStatus,
};
