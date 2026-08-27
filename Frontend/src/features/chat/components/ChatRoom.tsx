"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useChat } from "@/features/chat/useChat";
import { usePresence, lastSeenLabel } from "@/features/chat/usePresence";
import { uploadVoice, uploadImage } from "@/features/chat/api";
import type { ChatMessage } from "@/features/chat/types";
import { getCallHistory } from "@/features/video/api";
import type { CallRecord } from "@/features/video/types";

// Voice notes are served by the API host (not the Next app), so prefix the URL.
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/+$/, "");

interface ChatRoomProps {
  roomId: string;
  selfId: string | null;
  /** optional header title (e.g. the doctor's name) */
  title?: string;
  /** optional: called when the user taps a call button (video or audio) */
  onStartCall?: (type: "video" | "audio") => void;
}

// roomId is `${sortedIdA}_${sortedIdB}` — the other participant is whichever
// half isn't me. This gives us receiverId without threading it through props.
const deriveReceiverId = (roomId: string, selfId: string | null) =>
  selfId ? (roomId.split("_").find((id) => id !== selfId) ?? null) : null;

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
  });

const fmtDuration = (s: number) =>
  s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "";

function MsgActions({
  mine,
  onReply,
  onDelete,
}: {
  mine: boolean;
  onReply: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center self-center text-on-surface-variant/50">
      <button
        onClick={onReply}
        className="flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:text-primary"
        aria-label="رد"
      >
        <span className="material-symbols-outlined text-[16px]">reply</span>
      </button>
      {mine && (
        <button
          onClick={() => {
            if (window.confirm("حذف هذه الرسالة؟")) onDelete();
          }}
          className="flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:text-error"
          aria-label="حذف الرسالة"
        >
          <span className="material-symbols-outlined text-[16px]">delete</span>
        </button>
      )}
    </div>
  );
}

function QuotedReply({
  reply,
  mine,
}: {
  reply: NonNullable<ChatMessage["replyTo"]>;
  mine: boolean;
}) {
  const preview =
    reply.type === "audio"
      ? "🎤 رسالة صوتية"
      : reply.type === "image"
        ? "📷 صورة"
        : reply.message || "رسالة";
  return (
    <div
      className={`mb-1 border-r-2 rounded-lg px-2 py-1 text-caption ${
        mine
          ? "border-white/60 bg-white/10 text-white/80"
          : "border-primary bg-surface-container-low text-on-surface-variant"
      }`}
    >
      <span className="line-clamp-2">{preview}</span>
    </div>
  );
}

// Build the denormalized reply snapshot the backend stores.
const toReplySnapshot = (m: ChatMessage) => ({
  _id: m._id,
  senderType: m.senderType,
  type: m.type ?? ("text" as const),
  message:
    m.type === "audio" ? "🎤 رسالة صوتية" : m.type === "image" ? "📷 صورة" : m.message,
});

const dayKey = (iso: string) => new Date(iso).toDateString();
const dayLabel = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "اليوم";
  if (d.toDateString() === yesterday.toDateString()) return "أمس";
  return d.toLocaleDateString("ar-EG", { dateStyle: "medium" });
};

// Direction + status for an inline call entry, from the current user's view.
const callMeta = (c: CallRecord, selfId: string | null) => {
  const outgoing = c.callerId === selfId;
  const failed = c.status === "missed" || c.status === "rejected";
  return {
    icon: failed
      ? outgoing
        ? "call_missed_outgoing"
        : "call_missed"
      : c.type === "video"
        ? "videocam"
        : "call",
    color: failed ? "text-error" : "text-primary",
    label: `${c.type === "video" ? "مكالمة فيديو" : "مكالمة صوت"} ${outgoing ? "صادرة" : "واردة"}`,
    detail: failed
      ? c.status === "missed"
        ? "فائتة"
        : "مرفوضة"
      : fmtDuration(c.durationInSeconds),
  };
};

type TimelineItem =
  | { kind: "msg"; at: string; msg: ChatMessage }
  | { kind: "call"; at: string; call: CallRecord }
  | { kind: "date"; at: string; label: string };

export function ChatRoom({ roomId, selfId, title, onStartCall }: ChatRoomProps) {
  const receiverId = useMemo(
    () => deriveReceiverId(roomId, selfId),
    [roomId, selfId],
  );
  const {
    messages,
    loadingHistory,
    error,
    peerTyping,
    sendMessage,
    sendVoice,
    sendImage,
    deleteMessage,
    notifyTyping,
    loadMore,
    hasMore,
    loadingMore,
  } = useChat({ roomId, receiverId, selfId });

  const { online, lastSeen } = usePresence(receiverId);
  const statusText = peerTyping
    ? "يكتب الآن…"
    : online
      ? "متصل"
      : lastSeenLabel(lastSeen);

  // Call history for THIS conversation, interleaved with the messages so the
  // thread shows "video call · 0:31 / missed" entries inline (WhatsApp-style).
  const { data: allCalls = [] } = useQuery({
    queryKey: ["call-history"],
    queryFn: () => getCallHistory(1, 50),
  });
  const roomCalls = useMemo(
    () => allCalls.filter((c) => (c.roomId ?? "").replace(/^call_/, "") === roomId),
    [allCalls, roomId],
  );
  const timeline = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = [
      ...messages.map((m) => ({ kind: "msg" as const, at: m.createdAt, msg: m })),
      ...roomCalls.map((c) => ({ kind: "call" as const, at: c.createdAt, call: c })),
    ];
    items.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

    // Insert a date divider whenever the day changes.
    const withDates: TimelineItem[] = [];
    let lastDay = "";
    for (const it of items) {
      const k = dayKey(it.at);
      if (k !== lastDay) {
        withDates.push({ kind: "date", at: it.at, label: dayLabel(it.at) });
        lastDay = k;
      }
      withDates.push(it);
    }
    return withDates;
  }, [messages, roomCalls]);

  const [draft, setDraft] = useState("");
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");

  // When searching, show only text messages matching the query.
  const displayTimeline = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return timeline;
    return timeline.filter(
      (it) =>
        it.kind === "msg" &&
        !it.msg.isDeleted &&
        (it.msg.message ?? "").toLowerCase().includes(q),
    );
  }, [timeline, query]);
  const scrollRef = useRef<HTMLDivElement>(null);
  // scrollHeight snapshot taken right before loading older messages, so we can
  // keep the viewport anchored on the same message instead of jumping.
  const prependAnchor = useRef<number | null>(null);

  // After a render: restore position if we just prepended older messages,
  // otherwise pin the view to the latest item.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (prependAnchor.current != null) {
      el.scrollTop = el.scrollHeight - prependAnchor.current;
      prependAnchor.current = null;
      return;
    }
    el.scrollTo({ top: el.scrollHeight });
  }, [timeline, peerTyping]);

  const [atBottom, setAtBottom] = useState(true);

  // Track bottom-ness (for the jump button) + load older near the top.
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
    if (hasMore && !loadingMore && el.scrollTop < 80) {
      prependAnchor.current = el.scrollHeight;
      loadMore();
    }
  };

  const scrollToBottom = () =>
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(draft, replyingTo ? toReplySnapshot(replyingTo) : undefined);
    setDraft("");
    setReplyingTo(null);
  };

  // ── Voice notes: record via MediaRecorder → upload → send ──────────────
  const [recording, setRecording] = useState(false);
  const [recElapsed, setRecElapsed] = useState(0);
  const [uploadingVoice, setUploadingVoice] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  // ── Image attachment: pick → upload → send ─────────────────────────────
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!file) return;
    setMicError(null);
    setUploadingImage(true);
    try {
      const url = await uploadImage(file);
      sendImage(url);
    } catch {
      setMicError("تعذّر رفع الصورة");
    } finally {
      setUploadingImage(false);
    }
  };
  const chunksRef = useRef<Blob[]>([]);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recStartRef = useRef(0);
  const cancelledRef = useRef(false);

  const startRecording = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recStreamRef.current = stream;
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      cancelledRef.current = false;
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        recStreamRef.current?.getTracks().forEach((t) => t.stop());
        recStreamRef.current = null;
        setRecording(false);
        if (cancelledRef.current || chunksRef.current.length === 0) return;
        const blob = new Blob(chunksRef.current, {
          type: mr.mimeType || "audio/webm",
        });
        const duration = Math.max(
          1,
          Math.round((Date.now() - recStartRef.current) / 1000),
        );
        try {
          setUploadingVoice(true);
          const url = await uploadVoice(blob);
          sendVoice(url, duration);
        } catch {
          setMicError("تعذّر رفع التسجيل");
        } finally {
          setUploadingVoice(false);
        }
      };
      recorderRef.current = mr;
      recStartRef.current = Date.now();
      setRecElapsed(0);
      mr.start();
      setRecording(true);
    } catch {
      setMicError("تعذّر الوصول للمايك — تأكد من الإذن");
    }
  };

  const stopRecording = () => {
    cancelledRef.current = false;
    recorderRef.current?.stop();
  };

  const cancelRecording = () => {
    cancelledRef.current = true;
    recorderRef.current?.stop();
  };

  // Tick the recording timer once per second while recording.
  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setRecElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  const isMine = (m: ChatMessage) => m.senderId === selfId;

  return (
    <div className="relative flex h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-xl bg-white shadow-card">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-low text-primary">
            <span className="material-symbols-outlined">stethoscope</span>
            {online && (
              <span className="absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
            )}
          </div>
          <div>
            <p className="text-label-md text-on-surface">{title ?? "المحادثة"}</p>
            <p
              className={`text-caption ${
                peerTyping || online ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              {statusText}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSearching((s) => !s);
              setQuery("");
            }}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-all active:scale-95 ${
              searching
                ? "bg-primary-container text-white"
                : "border border-outline-variant text-primary hover:bg-surface-container-low"
            }`}
            aria-label="بحث"
          >
            <span className="material-symbols-outlined">search</span>
          </button>
          {onStartCall && (
            <>
              <button
                onClick={() => onStartCall("audio")}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-primary transition-all hover:bg-surface-container-low active:scale-95"
                aria-label="مكالمة صوتية"
              >
                <span className="material-symbols-outlined">call</span>
              </button>
              <button
                onClick={() => onStartCall("video")}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-white transition-all hover:opacity-90 active:scale-95"
                aria-label="مكالمة فيديو"
              >
                <span className="material-symbols-outlined">videocam</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Search bar */}
      {searching && (
        <div className="flex items-center gap-2 border-b border-outline-variant bg-surface-container-low px-6 py-2">
          <span className="material-symbols-outlined text-on-surface-variant">search</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في الرسائل…"
            className="flex-1 bg-transparent text-body-md text-on-surface outline-none"
          />
          {query && (
            <span className="text-caption text-on-surface-variant">
              {displayTimeline.length} نتيجة
            </span>
          )}
        </div>
      )}

      {/* Messages */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex-1 space-y-3 overflow-y-auto bg-surface-container-low px-6 py-4"
      >
        {loadingHistory && (
          <p className="py-8 text-center text-caption text-on-surface-variant">
            جارٍ تحميل الرسائل…
          </p>
        )}
        {loadingMore && (
          <p className="py-2 text-center text-caption text-on-surface-variant">
            جارٍ تحميل الأقدم…
          </p>
        )}
        {!loadingHistory && timeline.length === 0 && (
          <p className="py-8 text-center text-caption text-on-surface-variant">
            ابدأ المحادثة بأول رسالة
          </p>
        )}

        {displayTimeline.map((item, i) => {
          // Date divider (centered chip).
          if (item.kind === "date") {
            return (
              <div key={`date-${item.at}-${i}`} className="flex justify-center py-2">
                <span className="rounded-full bg-surface-container-high px-3 py-1 text-caption text-on-surface-variant">
                  {item.label}
                </span>
              </div>
            );
          }
          // Inline call entry (WhatsApp-style, centered pill).
          if (item.kind === "call") {
            const c = item.call;
            const meta = callMeta(c, selfId);
            return (
              <div key={`call-${c._id}`} className="flex justify-center">
                <div className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-caption shadow-sm">
                  <span className={`material-symbols-outlined text-[18px] ${meta.color}`}>
                    {meta.icon}
                  </span>
                  <span className="text-on-surface">{meta.label}</span>
                  {meta.detail && (
                    <span className="text-on-surface-variant">· {meta.detail}</span>
                  )}
                  <span className="text-[10px] text-on-surface-variant">
                    {timeLabel(c.createdAt)}
                  </span>
                </div>
              </div>
            );
          }

          const m = item.msg;

          // Deleted → tombstone.
          if (m.isDeleted) {
            return (
              <div key={m._id} className={`flex ${isMine(m) ? "justify-start" : "justify-end"}`}>
                <div className="flex items-center gap-1 rounded-xl bg-surface-container-high px-3 py-2 text-caption italic text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">block</span>
                  تم حذف هذه الرسالة
                </div>
              </div>
            );
          }

          // Image bubble.
          if (m.type === "image" && m.imageUrl) {
            return (
              <div
                key={m._id}
                className={`flex items-center gap-1 ${isMine(m) ? "justify-start" : "justify-end"}`}
              >
                <MsgActions
                  mine={isMine(m)}
                  onReply={() => setReplyingTo(m)}
                  onDelete={() => deleteMessage(m._id)}
                />
                <div
                  className={`max-w-[80%] overflow-hidden rounded-xl shadow-sm ${
                    isMine(m) ? "bg-primary-container" : "bg-white"
                  }`}
                >
                  <a href={`${API_BASE}${m.imageUrl}`} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${API_BASE}${m.imageUrl}`}
                      alt="صورة"
                      className="max-h-72 w-full cursor-pointer object-cover"
                    />
                  </a>
                  <div
                    className={`flex items-center gap-1 px-2 py-1 text-[10px] ${
                      isMine(m) ? "text-white/70" : "text-on-surface-variant"
                    }`}
                  >
                    <span>{timeLabel(m.createdAt)}</span>
                    {isMine(m) &&
                      (m.pending ? (
                        <span className="material-symbols-outlined text-[12px]">schedule</span>
                      ) : (
                        <span className="material-symbols-outlined text-[12px]">
                          {m.isRead ? "done_all" : "done"}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            );
          }

          // Voice-note bubble.
          if (m.type === "audio" && m.audioUrl) {
            return (
              <div
                key={m._id}
                className={`flex items-center gap-1 ${isMine(m) ? "justify-start" : "justify-end"}`}
              >
                <MsgActions
                  mine={isMine(m)}
                  onReply={() => setReplyingTo(m)}
                  onDelete={() => deleteMessage(m._id)}
                />
                <div
                  className={`max-w-[80%] rounded-xl px-3 py-2 shadow-sm ${
                    isMine(m) ? "bg-primary-container" : "bg-white"
                  }`}
                >
                  <audio
                    controls
                    preload="metadata"
                    src={`${API_BASE}${m.audioUrl}`}
                    className="h-10 w-56 max-w-full"
                  />
                  <div
                    className={`mt-1 flex items-center gap-1 text-[10px] ${
                      isMine(m) ? "text-white/70" : "text-on-surface-variant"
                    }`}
                  >
                    <span>{timeLabel(m.createdAt)}</span>
                    {m.duration ? <span>· {fmtDuration(m.duration)}</span> : null}
                    {isMine(m) &&
                      (m.pending ? (
                        <span className="material-symbols-outlined text-[12px]">
                          schedule
                        </span>
                      ) : (
                        <span className="material-symbols-outlined text-[12px]">
                          {m.isRead ? "done_all" : "done"}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            );
          }

          // Chat message bubble.
          return (
            <div
              key={m._id}
              className={`flex items-center gap-1 ${isMine(m) ? "justify-start" : "justify-end"}`}
            >
              <MsgActions
                mine={isMine(m)}
                onReply={() => setReplyingTo(m)}
                onDelete={() => deleteMessage(m._id)}
              />
              <div
                className={`max-w-[75%] rounded-xl px-4 py-2 shadow-sm ${
                  isMine(m)
                    ? "bg-primary-container text-white"
                    : "bg-white text-on-surface"
                }`}
              >
                {m.replyTo && <QuotedReply reply={m.replyTo} mine={isMine(m)} />}
                <p className="whitespace-pre-wrap break-words text-body-md">
                  {m.message}
                </p>
                <div
                  className={`mt-1 flex items-center gap-1 text-[10px] ${
                    isMine(m) ? "text-white/70" : "text-on-surface-variant"
                  }`}
                >
                  <span>{timeLabel(m.createdAt)}</span>
                  {isMine(m) &&
                    (m.pending ? (
                      <span className="material-symbols-outlined text-[12px]">
                        schedule
                      </span>
                    ) : (
                      <span className="material-symbols-outlined text-[12px]">
                        {m.isRead ? "done_all" : "done"}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          );
        })}

        {peerTyping && (
          <div className="flex justify-end">
            <div className="rounded-xl bg-white px-4 py-2 text-caption text-on-surface-variant shadow-sm">
              يكتب…
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="bg-error-container px-6 py-2 text-caption text-on-error-container">
          {error}
        </p>
      )}

      {micError && (
        <p className="bg-error-container px-6 py-2 text-caption text-on-error-container">
          {micError}
        </p>
      )}

      {/* Jump to latest */}
      {!atBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-24 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-white text-primary shadow-card-hover ring-1 ring-outline-variant/40 transition-transform hover:scale-105 active:scale-95"
          aria-label="النزول لآخر رسالة"
        >
          <span className="material-symbols-outlined">keyboard_arrow_down</span>
        </button>
      )}

      {/* Reply preview bar */}
      {replyingTo && (
        <div className="flex items-center gap-2 border-t border-outline-variant bg-surface-container-low px-6 py-2">
          <span className="material-symbols-outlined text-[18px] text-primary">reply</span>
          <div className="min-w-0 flex-1 border-r-2 border-primary pr-2">
            <p className="text-caption font-medium text-primary">
              رد على {isMine(replyingTo) ? "رسالتك" : "الرسالة"}
            </p>
            <p className="truncate text-caption text-on-surface-variant">
              {replyingTo.type === "audio"
                ? "🎤 رسالة صوتية"
                : replyingTo.type === "image"
                  ? "📷 صورة"
                  : replyingTo.message}
            </p>
          </div>
          <button
            onClick={() => setReplyingTo(null)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high"
            aria-label="إلغاء الرد"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* Composer */}
      <div className="flex items-center gap-3 border-t border-outline-variant px-6 py-4">
        {recording ? (
          <>
            <button
              type="button"
              onClick={cancelRecording}
              className="flex h-12 w-12 items-center justify-center rounded-full text-error transition-all hover:bg-error-container/40 active:scale-95"
              aria-label="إلغاء التسجيل"
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
            <div className="flex flex-1 items-center gap-2 text-error">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-error" />
              <span className="text-caption">جارٍ التسجيل…</span>
              <span className="font-mono text-caption tabular-nums">
                {`${Math.floor(recElapsed / 60)}:${String(recElapsed % 60).padStart(2, "0")}`}
              </span>
            </div>
            <button
              type="button"
              onClick={stopRecording}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-error text-white transition-all hover:opacity-90 active:scale-95"
              aria-label="إرسال التسجيل"
            >
              <span className="material-symbols-outlined">send</span>
            </button>
          </>
        ) : (
          <form onSubmit={submit} className="flex flex-1 items-center gap-3">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={onPickImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={uploadingImage}
              className="flex h-12 w-12 items-center justify-center rounded-full text-primary transition-all hover:bg-surface-container-low active:scale-95 disabled:opacity-40"
              aria-label="إرفاق صورة"
            >
              <span className="material-symbols-outlined">
                {uploadingImage ? "hourglass_empty" : "image"}
              </span>
            </button>
            <button
              type="button"
              onClick={startRecording}
              disabled={uploadingVoice}
              className="flex h-12 w-12 items-center justify-center rounded-full text-primary transition-all hover:bg-surface-container-low active:scale-95 disabled:opacity-40"
              aria-label="تسجيل رسالة صوتية"
            >
              <span className="material-symbols-outlined">
                {uploadingVoice ? "hourglass_empty" : "mic"}
              </span>
            </button>
            <input
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                notifyTyping();
              }}
              placeholder="اكتب رسالتك…"
              className="flex-1 rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 text-body-md text-on-surface outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
              aria-label="إرسال"
            >
              <span className="material-symbols-outlined">send</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
