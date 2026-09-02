import ChatModel from "./message.model.js";

const createMessage = async ({
  roomId,
  senderId,
  senderType,
  message,
  type,
  audioUrl,
  imageUrl,
  duration,
  replyTo,
}) => {
  return ChatModel.create({
    roomId,
    senderId,
    senderType,
    message,
    type,
    audioUrl,
    imageUrl,
    duration,
    replyTo,
  });
};

const getMessagesByRoom = async (roomId, { page = 1, limit = 30 } = {}) => {
  const skip = (page - 1) * limit;
  return ChatModel.find({ roomId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
};

// Soft-delete only if the message belongs to senderId (returns null otherwise).
// The content is cleared for privacy; the row stays as a tombstone.
const softDeleteMessage = (messageId, senderId) =>
  ChatModel.findOneAndUpdate(
    { _id: messageId, senderId },
    { isDeleted: true, message: "", audioUrl: "", imageUrl: "" },
    { new: true },
  );

const markRoomMessageAsRead = async (roomId, readerId) =>
  ChatModel.updateMany(
    { roomId, senderId: { $ne: readerId }, isRead: false },
    { isRead: true },
  );

const getUnreadCountFromRoom = async (roomId, readerId) => {
  return ChatModel.countDocuments({
    roomId,
    senderId: { $ne: readerId },
    isRead: false,
  });
};

const getRoomsForParticipant = async (participantId) => {
  const idStr = participantId.toString();
  const rooms = await ChatModel.aggregate([
    {
      $match: {
        roomId: { $regex: `(^${idStr}_)|(_${idStr}$)` },
      },
    },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$roomId",
        lastMessage: { $first: "$$ROOT" },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ["$senderId", participantId] },
                  { $eq: ["$isRead", false] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    { $sort: { "lastMessage.createdAt": -1 } },
  ]);
  return rooms;
};

export {
  createMessage,
  getMessagesByRoom,
  softDeleteMessage,
  markRoomMessageAsRead,
  getUnreadCountFromRoom,
  getRoomsForParticipant,
};
