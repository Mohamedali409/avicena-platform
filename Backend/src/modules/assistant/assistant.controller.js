import * as assistantService from "./assistant.service.js";
import { successResponse } from "../../shared/utils/ApiResponse.js";
import catchAsync from "../../shared/utils/catchAsync.js";
import crypto from "crypto";

// A session groups one triage conversation. The frontend generates/keeps a
// sessionId client-side once the chat starts and reuses it for every
// message, the document-analysis call, and the final booking confirmation.
const newSession = catchAsync(async (req, res) => {
  const sessionId = crypto.randomUUID();
  successResponse(res, "Session created.", { sessionId });
});

const sendMessage = catchAsync(async (req, res) => {
  const { sessionId, message, location } = req.body;

  const data = await assistantService.sendMessage({
    sessionId,
    userId: req.userId,
    message,
    location,
  });

  successResponse(res, "Message processed.", data);
});

const analyzeDocument = catchAsync(async (req, res) => {
  const { sessionId } = req.body;

  const data = await assistantService.analyzeDocument({
    sessionId,
    userId: req.userId,
    file: req.file,
  });

  successResponse(res, "Document analyzed.", data);
});

const confirmBooking = catchAsync(async (req, res) => {
  const { sessionId, docId, slotDate, slotTime, type } = req.body;

  const appointment = await assistantService.confirmBooking({
    sessionId,
    userId: req.userId,
    docId,
    slotDate,
    slotTime,
    type,
  });

  successResponse(res, "Appointment booked.", { appointment });
});

export { newSession, sendMessage, analyzeDocument, confirmBooking };
