import redisClient from "../../infrastructure/redis/redis.client.js";
import { SESSION_TTL_SECONDS } from "./assistant.constants.js";

const key = (sessionId) => `assistant:session:${sessionId}`;

// A session holds the conversation so far plus whatever the assistant has
// figured out (intent, specialization, location). It's intentionally
// ephemeral (Redis + TTL) rather than a Mongo collection — this is a triage
// conversation, not part of the patient's medical record.
const getSession = async (sessionId) => {
  const raw = await redisClient.get(key(sessionId));
  if (!raw) return null;
  return JSON.parse(raw);
};

const saveSession = async (sessionId, session) => {
  await redisClient.set(key(sessionId), JSON.stringify(session), {
    EX: SESSION_TTL_SECONDS,
  });
};

const createSession = async (sessionId, userId) => {
  const session = {
    userId,
    history: [], // [{ role: "user"|"assistant", content }]
    intent: null, // doctor | pharmacy | lab
    specialization: null,
    location: null, // { lng, lat }
    matches: [], // last set of recommended doctors/pharmacies/labs
    createdAt: Date.now(),
  };
  await saveSession(sessionId, session);
  return session;
};

const clearSession = async (sessionId) => {
  await redisClient.del(key(sessionId));
};

export { getSession, saveSession, createSession, clearSession };
