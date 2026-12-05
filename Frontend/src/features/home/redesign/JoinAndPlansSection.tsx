"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Handshake,
  Stethoscope,
  Pill,
  FlaskConical,
  UserPlus,
  Gem,
  CheckCircle2,
} from "lucide-react";
import { JoinModal, type JoinType } from "@/features/home/design/JoinModal";
import { SectionHeader, FadeInView, EASE_SMOOTH } from "./SectionHeader";

const JOIN_TABS: {
  key: JoinType;
  label: string;
  Icon: typeof Stethoscope;
  badge: string;
  titlePrefix: string;
  titleAccent: string;
  desc: string;
  cta: string;
}[] = [
  {
    key: "doctor",
    label: "طبيب",
    Icon: Stethoscope,
    badge: "انضم لشبكة أطباء Avicena",
    titlePrefix: "أنت طبيب؟",
    titleAccent: "مستقبلك يبدأ مع Avicena",
    desc: "انضم إلى شبكة Avicena وعرّف المرضى بخدماتك، وأدر مواعيدك واستشاراتك من منصة واحدة بسهولة واحترافية.",
    cta: "انضم إلينا كطبيب",
  },
  {
    key: "pharmacy",
    label: "صيدلية",
    Icon: Pill,
    badge: "انضم لشبكة صيدليات Avicena",
    titlePrefix: "صاحب صيدلية؟",
    titleAccent: "وسّع مبيعاتك مع Avicena",
    desc: "اعرض منتجاتك واستقبل الطلبات من آلاف المرضى، وأدِر المخزون والطلبات والتوصيل من لوحة تحكم واحدة.",
    cta: "سجّل صيدليتك",
  },
  {
    key: "lab",
    label: "معمل",
    Icon: FlaskConical,
    badge: "انضم لشبكة معامل Avicena",
    titlePrefix: "تمتلك معملاً؟",
    titleAccent: "استقبل الحجوزات مع Avicena",
    desc: "استقبل حجوزات التحاليل، اعرض قائمة تحاليلك وأسعارك، وأرسل النتائج إلكترونيًا لمرضاك بسهولة.",
    cta: "سجّل معملك",
  },
];

const PLANS = [
  {
    id: "basic",
    name: "الباقة الأساسية",
    desc: "للأفراد الباحثين عن سهولة الحجز ومتابعة المواعيد.",
    monthly: 0,
    annual: 0,
    popular: false,
    cta: "ابدأ مجاناً الآن",
    features: [
      "حجز مواعيد عيادات مجاناً",
      "ملف طبي رقمي شخصي",
      "تذكيرات المواعيد عبر الرسائل",
      "أرشيف الروشتات الإلكترونية",
    ],
  },
  {
    id: "premium",
    name: "الباقة المتميزة (Premium)",
    desc: "للأفراد الباحثين عن رعاية صحية مستمرة واستشارات غير محدودة.",
    monthly: 299,
    annual: 239,
    popular: true,
    cta: "اشترك في بريميوم",
    features: [
      "كل مزايا الباقة الأساسية",
      "استشارات فيديو غير محدودة شهرياً",
      "أولوية في الرد الطبي خلال 5 دقائق",
      "خصم 20% على التحاليل المنزلية",
      "مدير رعاية صحية شخصي",
    ],
  },
  {
    id: "family",
    name: "باقة العائلة المتكاملة",
    desc: "تغطية شاملة لكل أفراد الأسرة في اشتراك واحد موحد.",
    monthly: 599,
    annual: 479,
    popular: false,
    cta: "اشترك للعائلة",
    features: [
      "يشمل حتى 5 أفراد من العائلة",
      "جميع مميزات باقة بريميوم لكل فرد",
      "زيارة كشف منزلي مجانية سنوياً",
      "فحص دوري شامل مجاني لجميع الأفراد",
      "خط ساخن مخصص للطوارئ 24/7",
    ],
  },
];

export function JoinAndPlansSection() {
  const [joinTab, setJoinTab] = useState<JoinType>("doctor");
  const [openType, setOpenType] = useState<JoinType | null>(null);
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  const activeJoin = JOIN_TABS.find((t) => t.key === joinTab)!;
  const ActiveJoinIcon = activeJoin.Icon;

  return (
    <>
      {/* Partner Network CTA */}
      <section id="join-doctors" className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="انضم إلى Avicena"
            icon={<Handshake className="h-3.5 w-3.5 text-amber-600" />}
            title="هل أنت مقدّم خدمة صحية؟"
            description="اختر نوع نشاطك وابدأ استقبال المرضى وإدارة عملك الطبي من خلال منصة Avicena."
          />

          {/* Partner Tabs */}
          <div className="mx-auto mb-6 grid max-w-lg grid-cols-3 gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
            {JOIN_TABS.map((t) => {
              const Icon = t.Icon;
              const isActive = joinTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setJoinTab(t.key)}
                  className={`relative flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                    isActive
                      ? "text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="join-partner-tab"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-xl bg-[#0b1c30] shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icon className="h-4 w-4" />
                    <span>{t.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <FadeInView className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081726] via-[#0c273b] to-[#005a71] p-7 text-white shadow-xl sm:p-10 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/15 px-3.5 py-1 text-xs font-bold text-amber-200">
                  <ActiveJoinIcon className="h-3.5 w-3.5" />
                  <span>{activeJoin.badge}</span>
                </div>
                <h3 className="text-2xl font-extrabold sm:text-3xl">
                  {activeJoin.titlePrefix}{" "}
                  <span className="text-amber-300">{activeJoin.titleAccent}</span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-200/90 sm:text-base">
                  {activeJoin.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpenType(activeJoin.key)}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-7 py-4 text-sm font-extrabold text-[#0b1c30] shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-300 active:scale-[0.98]"
              >
                <UserPlus className="h-4 w-4" />
                <span>{activeJoin.cta}</span>
              </button>
            </div>
          </FadeInView>
        </div>

        <JoinModal type={openType} onClose={() => setOpenType(null)} />
      </section>

      {/* Subscription Plans */}
      <section id="plans" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="باقات الرعاية"
            icon={<Gem className="h-3.5 w-3.5 text-amber-600" />}
            title="اشتراكات تناسبك وتناسب عائلتك"
            description="وفر في تكاليف الرعاية الصحية مع باقات أفيسينا الشهرية والسنوية المتميزة."
          />

          {/* Interactive Billing Toggle */}
          <div className="mb-10 flex items-center justify-center gap-3 text-sm font-bold">
            <span
              className={
                billing === "monthly" ? "text-[#0b1c30]" : "text-slate-400"
              }
            >
              الدفع شهرياً
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={billing === "annual"}
              aria-label="التبديل بين الدفع الشهري والسنوي"
              onClick={() =>
                setBilling((b) => (b === "monthly" ? "annual" : "monthly"))
              }
              className={`relative flex h-8 w-14 items-center rounded-full p-1 transition-colors ${
                billing === "annual" ? "bg-primary-container" : "bg-slate-300"
              }`}
            >
              <motion.span
                layout
                transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                className={`h-6 w-6 rounded-full bg-white shadow-sm ${
                  billing === "annual" ? "mr-auto" : "ml-auto"
                }`}
              />
            </button>
            <span
              className={`flex items-center gap-2 ${
                billing === "annual" ? "text-[#0b1c30]" : "text-slate-500"
              }`}
            >
              <span>الدفع سنوياً</span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700">
                خصم 20%
              </span>
            </span>
          </div>

          <FadeInView className="grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const price =
                billing === "annual" ? plan.annual : plan.monthly;
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col justify-between rounded-3xl border p-7 transition-all duration-300 ${
                    plan.popular
                      ? "border-primary bg-gradient-to-b from-[#062834] to-[#0a3c4c] text-white shadow-xl lg:-translate-y-2"
                      : "border-slate-200/90 bg-white text-[#0b1c30] shadow-xs hover:border-primary/30 hover:shadow-md"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 left-6 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-extrabold text-[#0b1c30] shadow-sm">
                      الأكثر اختياراً
                    </span>
                  )}

                  <div>
                    <h3 className="text-lg font-extrabold">{plan.name}</h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${
                        plan.popular ? "text-cyan-100/80" : "text-slate-500"
                      }`}
                    >
                      {plan.desc}
                    </p>

                    <div className="my-6 flex items-baseline gap-1.5 border-y border-current/10 py-5">
                      {price === 0 ? (
                        <>
                          <span className="text-3xl font-extrabold">مجاناً</span>
                          <span className="text-xs opacity-75">/ مدى الحياة</span>
                        </>
                      ) : (
                        <>
                          <span className="text-4xl font-extrabold">
                            {price}
                          </span>
                          <span className="text-sm font-bold">ج.م</span>
                          <span className="text-xs opacity-75">
                            / {billing === "annual" ? "شهرياً (يُدفع سنوياً)" : "شهرياً"}
                          </span>
                        </>
                      )}
                    </div>

                    <ul className="space-y-3">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-xs font-medium sm:text-sm"
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              plan.popular
                                ? "text-emerald-300"
                                : "text-primary"
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href="/register"
                    className={`mt-8 flex h-12 items-center justify-center rounded-xl text-sm font-extrabold transition-all active:scale-[0.98] ${
                      plan.popular
                        ? "bg-amber-400 text-[#0b1c30] hover:bg-amber-300"
                        : "border border-slate-200 bg-slate-50 text-[#0b1c30] hover:border-primary hover:bg-primary hover:text-white"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              );
            })}
          </FadeInView>
        </div>
      </section>
    </>
  );
}
