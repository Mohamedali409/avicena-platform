  // real-time chat
// rooms
// messages
// online users

import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, index: true }, // `${userId}_${docId}`
    senderId: { type: mongoose.Schema.Types.ObjectId, required: true },
    senderType: { type: String, enum: ["user", "doctor"], required: true },
    // "text" (default), "audio" (voice note), or "image"
    type: { type: String, enum: ["text", "audio", "image"], default: "text" },
    message: { type: String, default: "" }, // text body (empty for media)
    audioUrl: { type: String }, // relative path served from /uploads
    imageUrl: { type: String }, // relative path served from /uploads
    duration: { type: Number }, // voice-note length in seconds
    isRead: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false }, // soft-delete (shows a tombstone)
    // Snapshot of the message being replied to (denormalized so no populate).
    replyTo: {
      _id: { type: mongoose.Schema.Types.ObjectId },
      senderType: { type: String },
      type: { type: String },
      message: { type: String },
    },
  },
  { timestamps: true },
);

const ChatModel = mongoose.models.chat || mongoose.model("chat", messageSchema);
export default ChatModel;
