import * as chatService from "./chat.service.js";
import * as requestService from "./chat.request.service.js";
import * as notificationService from "../notifications/notification.service.js";
import { emitNotification } from "../../infrastructure/socket/socket.server.js";
import { chatMessagesTotal } from "../../infrastructure/monitoring/metrics.service.js";

const registerChatHandlers = (io, socket) => {
  socket.on("chat:join", (roomId) => socket.join(roomId));
  socket.on("chat:leave", (roomId) => socket.leave(roomId));

  socket.on(
    "chat:message",
    async ({ roomId, receiverId, message, type, audioUrl, imageUrl, duration, replyTo }) => {
      try {
        if (socket.role !== "doctor") {
          await requestService.assertChatAllowed(socket.userId, receiverId);
        }

        const senderType = socket.role === "doctor" ? "doctor" : "user";

        const saved = await chatService.saveMessage({
          roomId,
          senderId: socket.userId,
          senderType,
          message,
          type,
          audioUrl,
          imageUrl,
          duration,
          replyTo,
        });

      socket.to(roomId).emit("chat:message", saved);
      socket.emit("chat:message:sent", saved);
      chatMessagesTotal.inc({ sender_type: socket.role || "user" });

      if (receiverId) {
        const recipientType = senderType === "doctor" ? "user" : "doctor";
        const notification = await notificationService.createNotification({
          recipientId: receiverId,
          recipientType,
          type: "chat",
          title: "رسالة جديدة",
          message:
            type === "audio"
              ? "🎤 رسالة صوتية"
              : type === "image"
                ? "📷 صورة"
                : (message || "").substring(0, 50),
          data: { roomId, senderId: socket.userId },
        });
        emitNotification(receiverId, notification);
      }
    } catch (err) {
      socket.emit("chat:error", { message: err.message });
    }
  });

  socket.on("chat:typing", ({ roomId }) =>
    socket.to(roomId).emit("chat:typing", { roomId, senderId: socket.userId }),
  );
  socket.on("chat:stopTyping", ({ roomId }) =>
    socket
      .to(roomId)
      .emit("chat:stopTyping", { roomId, senderId: socket.userId }),
  );

  socket.on("chat:read", async ({ roomId }) => {
    try {
      await chatService.markRoomAsRead(roomId, socket.userId);
      socket.to(roomId).emit("chat:read", { roomId, readerId: socket.userId });
    } catch (err) {
      socket.emit("chat:error", { message: err.message });
    }
  });

  // Delete own message (soft) → notify the whole room to show a tombstone.
  socket.on("chat:delete", async ({ roomId, messageId }) => {
    try {
      await chatService.deleteMessage(messageId, socket.userId);
      io.to(roomId).emit("chat:deleted", { roomId, messageId });
    } catch (err) {
      socket.emit("chat:error", { message: err.message });
    }
  });
};

export { registerChatHandlers };
