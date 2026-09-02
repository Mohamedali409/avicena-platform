"use client";

import { usePresence } from "./usePresence";

// A small green dot shown when `userId` is online. Safe to render per list row
// (it calls the presence hook once for its own user).
export function PresenceDot({ userId }: { userId: string }) {
  const { online } = usePresence(userId || null);
  if (!online) return null;
  return (
    <span className="absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
  );
}
