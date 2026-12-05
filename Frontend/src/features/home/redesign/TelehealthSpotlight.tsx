/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Radio,
  CheckCircle2,
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { FadeInView } from "./SectionHeader";

const PILLARS = [
  "خصوصية وتشفير كامل (HIPAA)",
  "روشتة إلكترونية فورية",
  "متابعة مجانية لمدة 3 أيام",
  "استشارة صوتية أو مرئية HD",
];

export function TelehealthSpotlight() {
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);

  return (
    <section id="telehealth" className="py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#06232d] via-[#093848] to-[#0e6277] p-6 text-white shadow-[0_28px_70px_-20px_rgba(6,35,45,0.45)] sm:p-10 lg:p-14">
          {/* Decorative Ambient Blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl"
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            {/* Copy */}
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-cyan-100 backdrop-blur-sm">
                <Radio className="h-3.5 w-3.5 text-emerald-300" />
                <span>التطبيب عن بُعد (Telehealth)</span>
              </div>

              <h2 className="text-2xl font-extrabold leading-snug sm:text-3xl lg:text-4xl">
                طبيبك معاك أينما كنت.. استشارة فيديو فورية
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-cyan-100/85 sm:text-base">
                احصل على تشخيص دقيق واستشارة طبية بالفيديو أو الصوت مع نخبة من
                الاستشاريين بدون عناء الطريق أو الانتظار، مع وصفة علاجية معتمدة
                قابلة للصرف الفوري.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PILLARS.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-white sm:text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/doctors"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#0b1c30] shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-300 active:scale-[0.98]"
                >
                  <Video className="h-4 w-4" />
                  <span>ابدأ استشارة الآن</span>
                </Link>
                <Link
                  href="/doctors"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <span>تصفح أطباء الأونلاين</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Interactive Video Call Preview Frame */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-sm rounded-3xl border border-white/15 bg-[#041921]/85 p-3.5 shadow-2xl backdrop-blur-md">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900">
                  <img
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=80"
                    alt="استشارة فيديو مع د. سارة العدوي"
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

                  {/* Top Encrypted Tag */}
                  <div className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    <Lock className="h-3 w-3 text-emerald-400" />
                    <span>مكالمة مشفرة E2E</span>
                  </div>

                  {/* Doctor Status Pill */}
                  <div className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>د. سارة العدوي (متصل)</span>
                  </div>

                  {/* Patient Picture-in-Picture */}
                  <div className="absolute bottom-3 left-3 flex h-16 w-14 items-center justify-center overflow-hidden rounded-xl border-2 border-white/40 bg-slate-800 shadow-lg">
                    {camOff ? (
                      <VideoOff className="h-5 w-5 text-slate-400" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-700 to-slate-800 text-[10px] font-bold text-white">
                        أنت
                      </div>
                    )}
                  </div>
                </div>

                {/* Controls Bar */}
                <div className="mt-3 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "إلغاء كتم الصوت" : "كتم الصوت"}
                    title={muted ? "إلغاء كتم الصوت" : "كتم الصوت"}
                    className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                      muted
                        ? "bg-amber-500 text-[#0b1c30]"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {muted ? (
                      <MicOff className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCamOff((c) => !c)}
                    aria-label={camOff ? "تشغيل الكاميرا" : "إيقاف الكاميرا"}
                    title={camOff ? "تشغيل الكاميرا" : "إيقاف الكاميرا"}
                    className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                      camOff
                        ? "bg-amber-500 text-[#0b1c30]"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {camOff ? (
                      <VideoOff className="h-4 w-4" />
                    ) : (
                      <Video className="h-4 w-4" />
                    )}
                  </button>

                  <Link
                    href="/doctors"
                    title="حجز استشارة فيديو"
                    aria-label="حجز استشارة فيديو"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-500 text-white transition-colors hover:bg-rose-600"
                  >
                    <PhoneOff className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </FadeInView>
      </div>
    </section>
  );
}
