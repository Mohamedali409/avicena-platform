import { Server } from "socket.io";
import ChatModel from "../../modules/chat/message.model.js";
import NotificationModel from "../../modules/notifications/notification.model.js";
import { socketAuthMiddleware } from "./socket.auth.js";
import { registerChatHandlers } from "../../modules/chat/chat.socket.js";
import { registerVideoHandlers } from "../../modules/video-call/video.socket.js";
import { registerNotificationHandlers } from "../../modules/notifications/notification.socket.js";
import { getCache, setCache } from "../redis/cache.service.js";

let io;

const onlineUser = new Map();
// userId → last-disconnect timestamp (ms). In-memory is a fast path; the value
// is also persisted in Redis so "last seen" survives a server restart/deploy.
const lastSeen = new Map();
const LAST_SEEN_KEY = (userId) => `presence:lastseen:${userId}`;
const LAST_SEEN_TTL = 60 * 60 * 24 * 30; // 30 days

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: [
        "http://localhost:3000", // Next.js dev (this frontend)
        "http://localhost:5173",
        "http://localhost:5174",
        process.env.FRONTEND_URL,
        process.env.ADMIN_URL,
        ...(process.env.CLIENT_ORIGIN?.split(",").map((o) => o.trim()) ?? []),
      ].filter(Boolean),
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    const uid = socket.userId;
    console.log(`Connected: ${uid} [${socket.role}]`);
    // Join personal notification room
    socket.join(`user:${uid}`);

    // Track online presence
    onlineUser.set(uid, socket.id);
    io.emit("presence:online", { userId: uid });

    // Chat
    registerChatHandlers(io, socket);

    // Video Call (WebRTC signaling)
    registerVideoHandlers(io, socket);

    // Notification
    registerNotificationHandlers(io, socket);

    // presence check

    socket.on("presence:check", async ({ userId }) => {
      const online = onlineUser.has(userId);
      let seen = null;
      if (!online) {
        // fast in-memory value, else fall back to the persisted Redis value
        seen = lastSeen.get(userId) ?? (await getCache(LAST_SEEN_KEY(userId)));
      }
      socket.emit("presence:status", { userId, online, lastSeen: seen });
    });

    socket.on("disconnect", () => {
      console.log(`Disconnected: ${uid}`);
      onlineUser.delete(uid);
      const seenAt = Date.now();
      lastSeen.set(uid, seenAt);
      // persist (fire-and-forget) so last-seen survives restarts
      setCache(LAST_SEEN_KEY(uid), seenAt, LAST_SEEN_TTL).catch(() => {});
      io.emit("presence:offline", { userId: uid, lastSeen: seenAt });
    });
  });

  return io;
};

export const emitNotification = (recipientId, payload) => {
  if (io) io.to(`user:${recipientId}`).emit("notification:new", payload);
};

export const isUserOnline = (userId) => onlineUser.has(userId.toString());

export { io };
