import { Router } from "express";
import * as chatController from "./chat.controller.js";
import * as requestController from "./chat-request.controller.js";
import { doctorGuard } from "../../shared/guards/doctor.guard.js";
import { authGuard } from "../../shared/guards/auth.guard.js";
import voiceUpload from "../../shared/middleware/voice.multer.js";
import chatImageUpload from "../../shared/middleware/chatImage.multer.js";

const router = Router();

const anyAuth = (req, res, next) => {
  if (req.headers.dtoken || req.cookies?.dtoken)
    return doctorGuard(req, res, next);
  return authGuard(req, res, next);
};

router.post("/request", authGuard, requestController.sendRequest);
router.post("/my-requests", authGuard, requestController.getMyRequests);

router.post("/doctor/requests", authGuard, requestController.getDoctorRequests);
router.post(
  "/doctor/request/accept",
  authGuard,
  requestController.acceeptRequest,
);
router.post(
  "/doctor/request/reject",
  authGuard,
  requestController.rejectRequest,
);

router.use(anyAuth);

// Voice-note upload (multipart field "audio") → { url }
router.post(
  "/upload-voice",
  voiceUpload.single("audio"),
  chatController.uploadVoice,
);

// Chat image upload (multipart field "image") → { url }
router.post(
  "/upload-image",
  chatImageUpload.single("image"),
  chatController.uploadImage,
);

router.get("/conversations", chatController.getMyConversations);
router.get("/room/:otherId/id", chatController.getRoomIdWith);
router.get("/room/:roomId", chatController.getRoomMessages);
router.get("/room/:roomId/unread", chatController.getRoomUnreadCount);
router.get("/room/:roomId/read", chatController.markRoomAsRead);

export default router;
