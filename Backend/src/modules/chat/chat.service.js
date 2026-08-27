import ApiError from "../../shared/utils/ApiError.js";
import * as chatRepo from "./chat.repository.js";

const buildRoomId = (idA, idB) => {
  const [a, b] = [idA.toString(), idB.toString()].sort();
  return `${a}_${b}`;
};

const saveMessage = async ({
  roomId,
  senderId,
  senderType,
  message,
  type = "text",
  audioUrl,
  imageUrl,
  duration,
  replyTo,
}) => {
  if (type === "audio") {
    if (!audioUrl) {
      throw new ApiError("Audio URL is required", 400);
    }
  } else if (type === "image") {
    if (!imageUrl) {
      throw new ApiError("Image URL is required", 400);
    }
  } else if (!message || !message.trim()) {
    throw new ApiError("The message cannot be empty", 400);
  }

  return chatRepo.createMessage({
    roomId,
    senderId,
    senderType,
    type,
    message: message ? message.trim() : "",
    audioUrl,
    imageUrl,
    duration,
    replyTo,
  });
};

const getMessages = async (roomId, query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 30;
  const message = await chatRepo.getMessagesByRoom(roomId, { page, limit });
  return message.reverse();
};

const markRoomAsRead = async (roomId, readerId) => {
  return chatRepo.markRoomMessageAsRead(roomId, readerId);
};

const getUnreadCount = async (roomId, readerId) => {
  return chatRepo.getUnreadCountFromRoom(roomId, readerId);
};

const getConversation = async (participantId) => {
  return chatRepo.getRoomsForParticipant(participantId);
};

const deleteMessage = async (messageId, senderId) => {
  const msg = await chatRepo.softDeleteMessage(messageId, senderId);
  if (!msg) throw new ApiError("Message not found or not yours", 404);
  return msg;
};

export {
  buildRoomId,
  saveMessage,
  deleteMessage,
  getMessages,
  markRoomAsRead,
  getUnreadCount,
  getConversation,
};
