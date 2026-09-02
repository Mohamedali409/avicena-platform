"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket/socket";
import { SOCKET_EVENTS } from "@/lib/socket/events";

interface Presence {
  online: boolean;
  lastSeen: number | null; // ms epoch, or null if online / unknown
}

// Live online/offline + last-seen for one user, driven by the shared socket:
// asks once (presence:check) then follows presence:online / presence:offline.
export function usePresence(userId: string | null): Presence {
  const [presence, setPresence] = useState<Presence>({
    online: false,
    lastSeen: null,
  });

  useEffect(() => {
    if (!userId) return;
    const socket = getSocket();

    const onStatus = (p: { userId: string; online: boolean; lastSeen?: number | null }) => {
      if (p.userId !== userId) return;
      setPresence({ online: p.online, lastSeen: p.lastSeen ?? null });
    };
    const onOnline = (p: { userId: string }) => {
      if (p.userId === userId) setPresence({ online: true, lastSeen: null });
    };
    const onOffline = (p: { userId: string; lastSeen?: number }) => {
      if (p.userId === userId)
        setPresence({ online: false, lastSeen: p.lastSeen ?? Date.now() });
    };

    socket.on(SOCKET_EVENTS.presenceStatus, onStatus);
    socket.on(SOCKET_EVENTS.presenceOnline, onOnline);
    socket.on(SOCKET_EVENTS.presenceOffline, onOffline);

    // ask for the current state now (and again if the socket reconnects)
    const ask = () => socket.emit(SOCKET_EVENTS.presenceCheck, { userId });
    ask();
    socket.on("connect", ask);

    return () => {
      socket.off(SOCKET_EVENTS.presenceStatus, onStatus);
      socket.off(SOCKET_EVENTS.presenceOnline, onOnline);
      socket.off(SOCKET_EVENTS.presenceOffline, onOffline);
      socket.off("connect", ask);
    };
  }, [userId]);

  return presence;
}

// "آخر ظهور منذ ..." — a short relative Arabic label for a last-seen timestamp.
export const lastSeenLabel = (ms: number | null): string => {
  if (!ms) return "غير متصل";
  const diff = Date.now() - ms;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "آخر ظهور الآن";
  if (min < 60) return `آخر ظهور منذ ${min} دقيقة`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `آخر ظهور منذ ${hr} ساعة`;
  const days = Math.floor(hr / 24);
  if (days === 1) return "آخر ظهور أمس";
  return `آخر ظهور ${new Date(ms).toLocaleDateString("ar-EG", { dateStyle: "medium" })}`;
};
