import type { ParticipantType } from "@/lib/socket/events";

export interface ChatMessage {
  _id: string;
  roomId: string;
  senderId: string;
  senderType: ParticipantType;
  message: string;
  isRead: boolean;
  isDeleted?: boolean;
  // snapshot of the message this one replies to (denormalized)
  replyTo?: {
    _id: string;
    senderType?: ParticipantType;
    type?: "text" | "audio" | "image";
    message?: string;
  };
  createdAt: string;
  updatedAt?: string;
  // "text" (default), "audio" (voice note), or "image"
  type?: "text" | "audio" | "image";
  audioUrl?: string; // relative path served from the API's /uploads
  imageUrl?: string; // relative path served from the API's /uploads
  duration?: number; // voice-note length in seconds
  // client-only: set on optimistic messages before the server echo arrives
  pending?: boolean;
}

export interface Conversation {
  roomId: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unread?: number;
  // the backend shape may vary; keep it open for the list UI
  [key: string]: unknown;
}

export type ChatRequestStatus = "pending" | "accepted" | "rejected";

export interface ChatRequest {
  _id: string;
  userId: string;
  docId: string;
  roomId: string;
  initialMessage: string;
  status: ChatRequestStatus;
  rejectReason?: string;
  createdAt: string;
}
