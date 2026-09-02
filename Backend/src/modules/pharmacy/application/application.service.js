import ApiError from "../../../shared/utils/ApiError.js";
import { APPLICATION_STATUS } from "./application.constants.js";
import * as pharmacyApplicationRepository from "./application.repository.js";
import validator from "validator";
import * as pharmacyRepository from "../pharmacy/pharmacy.repository.js";
import * as doctorRepository from "../../doctors/doctor.repository.js";
import * as labRepository from "../../labs/labs.repository.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendPharmacyCredentialsEmail } from "../../../infrastructure/mail/mail.service.js";
import { logAudit } from "../../../audit/audit.service.js";
import {
  AUDIT_ACTIONS,
  AUDIT_RESOURCES,
} from "../../../audit/audit.constants.js";

const generatePassword = () => {
  return crypto.randomBytes(6).toString("hex");
};

const submitApplication = async (data) => {
  const {
    type = "pharmacy",
    pharmacyName,
    ownerName,
    email,
    phone,
    address,
    licenseNumber,
    description,
    documents,
  } = data;

  // address may arrive as a JSON string from the multipart form.
  let addr = address;
  if (typeof addr === "string") {
    try {
      addr = JSON.parse(addr);
    } catch {
      addr = { line1: address, city: "" };
    }
  }

  // Required fields
  if (
    !pharmacyName ||
    !ownerName ||
    !email ||
    !phone ||
    !address ||
    !licenseNumber
  ) {
    throw new ApiError("All required fields must be provided", 400);
  }

  // Email validation
  if (!validator.isEmail(email)) {
    throw new ApiError("Invalid email address", 400);
  }

  const existingEmail =
    await pharmacyApplicationRepository.findApplicationByEmail(email);

  if (existingEmail) {
    throw new ApiError("An application with this email already exists", 409);
  }

  // Check license
  const existingLicense =
    await pharmacyApplicationRepository.findApplicationByLicense(licenseNumber);

  if (existingLicense) {
    throw new ApiError("This license number has already been used", 409);
  }

  // Create application
  const application = await pharmacyApplicationRepository.createApplication({
    type,
    pharmacyName,
    ownerName,
    email,
    phone,
    address: addr,
    licenseNumber,
    description,
    documents,
  });

  return application;
};

// Get all application
const getAllApplication = async () => {
  return pharmacyApplicationRepository.getAllApplications();
};

// Get application by id
const getApplicationById = async (id) => {
  const application =
    await pharmacyApplicationRepository.findApplicationById(id);

  if (!application) throw new ApiError("Application not found.", 404);

  return application;
};

// Approve application
const approveApplication = async (applicationId, adminId) => {
  const application =
    await pharmacyApplicationRepository.findApplicationById(applicationId);

  if (!application) {
    throw new ApiError("Application not found", 404);
  }

  if (application.status !== "pending") {
    throw new ApiError(`Application already ${application.status}`, 400);
  }

  // Generate password
  const generatedPassword = generatePassword();

  // Hash password
  const hashedPassword = await bcrypt.hash(generatedPassword, 10);

  // Create the account matching the application TYPE (doctor / lab / pharmacy).
  const type = application.type || "pharmacy";
  const common = {
    email: application.email,
    password: hashedPassword,
    phone: application.phone,
    address: application.address,
    isVerified: true,
    isActive: true,
  };

  let account;
  if (type === "doctor") {
    // The join form doesn't collect clinical details — seed sensible defaults;
    // the doctor completes their profile after first login.
    account = await doctorRepository.createDoctor({
      ...common,
      doctorName: application.pharmacyName,
      specialization: application.description
        ? application.description.slice(0, 60)
        : "طب عام",
      degree: "غير محدد",
      expertise: "غير محدد",
      about: application.description || application.pharmacyName,
      fees: 100,
      consultation_fees: 100,
      date: Date.now(),
      start_booked: { from: 9, to: 17, booking_period: 30 },
    });
  } else if (type === "lab") {
    account = await labRepository.createLabeAccount({
      ...common,
      name: application.pharmacyName,
      certifications: application.licenseNumber ? [application.licenseNumber] : [],
      tests: [],
    });
  } else {
    account = await pharmacyRepository.createPharmacy({
      ...common,
      pharmacyName: application.pharmacyName,
      ownerName: application.ownerName,
      licenseNumber: application.licenseNumber,
      description: application.description,
    });
  }

  // Update Application
  application.status = "approved";
  application.reviewedBy = adminId;
  application.reviewedAt = new Date();
  await application.save();

  await sendPharmacyCredentialsEmail(
    application.email,
    application.ownerName,
    generatedPassword,
  );

  return {
    application,
    account: {
      _id: account._id,
      type,
      name: application.pharmacyName,
      email: application.email,
      phone: application.phone,
    },
  };
};

// Reject application
const rejectApplication = async (id, adminId, rejectReason, req) => {
  const application =
    await pharmacyApplicationRepository.findApplicationById(id);

  if (!application) {
    throw new ApiError("Application not found", 404);
  }

  if (application.status !== APPLICATION_STATUS.PENDING) {
    throw new ApiError("Application has already been reviewed", 400);
  }

  const updated = await pharmacyApplicationRepository.updateApplication(id, {
    status: APPLICATION_STATUS.REJECTED,
    reviewedBy: adminId,
    reviewedAt: new Date(),
    rejectReason,
  });

  logAudit({
    actorId: adminId,
    actorRole: "admin",
    action: AUDIT_ACTIONS.REJECT,
    resourceType: AUDIT_RESOURCES.PHARMACY_APPLICATION,
    resourceId: id,
    description: `Rejected pharmacy application for ${application.pharmacyName} (${application.email})`,
    metadata: { rejectReason },
    req,
  });

  return updated;
};

// Delete application
const deleteApplication = async (id) => {
  const application =
    await pharmacyApplicationRepository.findApplicationById(id);

  if (!application) {
    throw new ApiError("Application not found", 404);
  }

  await pharmacyApplicationRepository.deleteApplication(id);

  return {
    message: "Application deleted successfully",
  };
};

// Dashboard statistics
const getApplicationStatistics = async () => {
  const total = await pharmacyApplicationRepository.countApplications();

  const pending = (
    await pharmacyApplicationRepository.getApplicationByStatus(
      APPLICATION_STATUS.PENDING,
    )
  ).length;

  const approved = (
    await pharmacyApplicationRepository.getApplicationByStatus(
      APPLICATION_STATUS.APPROVED,
    )
  ).length;

  const rejected = (
    await pharmacyApplicationRepository.getApplicationByStatus(
      APPLICATION_STATUS.REJECTED,
    )
  ).length;

  return {
    total,
    pending,
    approved,
    rejected,
  };
};
export {
  submitApplication,
  getAllApplication,
  getApplicationById,
  approveApplication,
  rejectApplication,
  deleteApplication,
  getApplicationStatistics,
};
