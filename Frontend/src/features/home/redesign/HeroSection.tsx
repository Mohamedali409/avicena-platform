"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Stethoscope,
  FlaskConical,
  Pill,
  ShieldCheck,
  Zap,
  Video,
  UserCheck,
  Hospital,
  Star,
  CalendarCheck,
  FileCheck2,
  Sparkles,
  Clock,
} from "lucide-react";
import { GOVERNORATES } from "@/features/home/taxonomy";
import { EASE_SMOOTH } from "./SectionHeader";

const TABS = [
  {
    key: "doctors",
    label: "حجز أو استشارة",
    Icon: Stethoscope,
    fieldLabel: "الطبيب أو التخصص",
    placeholder: "ابحث باسم الطبيب أو التخصص… (باطنة، قلب، د. حسام)",
  },
  {
    key: "labs",
    label: "تحاليل ومعامل",
    Icon: FlaskConical,
    fieldLabel: "المعمل أو التحليل",
    placeholder: "ابحث باسم المعمل أو المدينة…",
  },
  {
    key: "pharmacies",
    label: "صيدليات",
    Icon: Pill,
    fieldLabel: "الصيدلية أو الدواء",
    placeholder: "ابحث باسم الصيدلية أو المدينة…",
  },
] as const;

const QUICK_TAGS = [
  { label: "باطنة عامة", href: "/doctors?specialty=internal" },
  { label: "طب الأطفال", href: "/doctors?specialty=pediatrics" },
  { label: "أمراض القلب", href: "/doctors?specialty=cardiology" },
  { label: "عظام ومفاصل", href: "/doctors?specialty=orthopedics" },
  { label: "جلدية وتجميل", href: "/doctors?specialty=dermatology" },
  { label: "استشارة أونلاين", href: "/doctors" },
];

const HERO_STATS = [
  { Icon: UserCheck, value: "+1,200", label: "طبيب واستشاري معتمد" },
  { Icon: Hospital, value: "+40,000", label: "مريض يتلقون الرعاية" },
  { Icon: Stethoscope, value: "25+", label: "تخصص طبي وجراحي" },
  { Icon: Star, value: "4.9 / 5", label: "تقييم ورضا المرضى" },
];

export function HeroSection() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("doctors");
  const [q, setQ] = useState("");
  const [gov, setGov] = useState("");

  const active = TABS.find((t) => t.key === tab)!;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (gov) params.set("governorate", gov);
    const qs = params.toString();
    router.push(`/${tab}${qs ? `?${qs}` : ""}`);
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-[#eaf6fa] via-[#f4fafd] to-[#f8fbff] pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pt-16"
    >
      {/* Subtle architectural background glow & medical grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(14, 116, 144, 0.12), transparent 42%), radial-gradient(circle at 12% 30%, rgba(20, 184, 166, 0.09), transparent 38%), radial-gradient(rgba(14, 116, 144, 0.08) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 28px 28px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Right / Start Column: Copy + Search Command Box */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_SMOOTH }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/85 px-4 py-1.5 text-xs font-bold text-primary shadow-sm backdrop-blur-md"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>منظومة أفيسينا — رعاية طبية موثوقة بين يديك</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: EASE_SMOOTH }}
              className="text-3xl font-extrabold leading-[1.2] tracking-tight text-[#0b1c30] sm:text-4xl lg:text-[46px]"
            >
              احجز رعايتك الصحية{" "}
              <span className="bg-gradient-to-l from-[#005a71] via-[#0e7490] to-[#0d9488] bg-clip-text text-transparent">
                بسهولة وأمان
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: EASE_SMOOTH }}
              className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              ابحث عن الطبيب المناسب، اختر تخصصك، واحجز موعدك في دقائق — منظومة
              متكاملة من حجز العيادة والاستشارة المرئية وحتى التحاليل وصرف
              الروشتة.
            </motion.p>

            {/* Trust Pills */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: EASE_SMOOTH }}
              className="mt-5 flex flex-wrap gap-2.5"
            >
              {[
                { Icon: UserCheck, text: "+1,200 طبيب واستشاري مرخص" },
                { Icon: Zap, text: "تأكيد حجز فوري بدون رسوم" },
                { Icon: Video, text: "استشارات أونلاين 24/7" },
              ].map(({ Icon, text }) => (
                <span
                  key={text}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-sm"
                >
                  <Icon className="h-3.5 w-3.5 text-primary-container" />
                  {text}
                </span>
              ))}
            </motion.div>

            {/* Unified Search Command Card */}
            <motion.div
              id="search-box-anchor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE_SMOOTH }}
              className="mt-7 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-[0_20px_50px_-15px_rgba(0,90,113,0.14)] backdrop-blur-md sm:p-5"
            >
              {/* Animated Tabs */}
              <div
                role="tablist"
                aria-label="نوع البحث"
                className="mb-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100/90 p-1"
              >
                {TABS.map((t) => {
                  const Icon = t.Icon;
                  const isActive = tab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setTab(t.key)}
                      className={`relative flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                        isActive
                          ? "text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hero-search-tab"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-l from-[#005a71] to-[#0e7490] shadow-sm"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{t.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search Inputs */}
              <form
                onSubmit={handleSearch}
                className="grid gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-6">
                  <label
                    htmlFor="hero-q"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    {active.fieldLabel}
                  </label>
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-slate-400" />
                    <input
                      id="hero-q"
                      type="text"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder={active.placeholder}
                      autoComplete="off"
                      className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-3 pr-10 text-sm text-[#0b1c30] outline-none transition-all placeholder:text-slate-400 focus:border-primary-container focus:bg-white focus:ring-4 focus:ring-primary-container/10"
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="hero-gov"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    المحافظة
                  </label>
                  <div className="relative flex items-center">
                    <MapPin className="pointer-events-none absolute right-3 h-4 w-4 text-slate-400" />
                    <select
                      id="hero-gov"
                      value={gov}
                      onChange={(e) => setGov(e.target.value)}
                      className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 pl-3 pr-9 text-sm text-[#0b1c30] outline-none transition-all focus:border-primary-container focus:bg-white focus:ring-4 focus:ring-primary-container/10"
                    >
                      <option value="">كل المحافظات</option>
                      {GOVERNORATES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#005a71] to-[#0e7490] px-4 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all hover:brightness-110 active:scale-[0.98]"
                  >
                    <Search className="h-4 w-4" />
                    <span>ابحث الآن</span>
                  </button>
                </div>
              </form>

              {/* Quick Tags */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                <span className="text-xs font-bold text-slate-500">
                  الأكثر بحثاً:
                </span>
                {QUICK_TAGS.map((qk) => (
                  <button
                    key={qk.label}
                    type="button"
                    onClick={() => router.push(qk.href)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-primary-container/40 hover:bg-primary/5 hover:text-primary"
                  >
                    {qk.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Left / End Column: Live Care Preview Visual (Desktop & Tablet) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.18, ease: EASE_SMOOTH }}
            className="hidden lg:col-span-5 lg:block"
          >
            <div className="relative mx-auto max-w-md">
              {/* Soft decorative backdrop glow */}
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#0e7490]/20 via-teal-400/10 to-amber-300/15 blur-2xl"
              />

              <div className="relative space-y-4 rounded-3xl border border-white/80 bg-white/90 p-5 shadow-[0_24px_60px_-15px_rgba(11,28,48,0.14)] backdrop-blur-xl">
                {/* Top Status Bar */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      أطباء متاحون للاستشارة الآن
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    متصل 24/7
                  </span>
                </div>

                {/* Live Doctor Consultation Preview Card */}
                <div className="rounded-2xl bg-gradient-to-br from-[#062834] to-[#0e5a6f] p-4 text-white shadow-md">
                  <div className="flex items-center gap-3.5">
                    <img
                      src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=160&q=80"
                      alt="استشاري طبيب"
                      className="h-14 w-14 rounded-2xl border-2 border-white/25 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold">
                          د. حسام عثمان
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                          <Star className="h-3 w-3 fill-amber-300" /> 4.9
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-cyan-100/80">
                        استشاري أمراض القلب والأوعية الدموية
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-[11px] text-cyan-100/90">
                        <Clock className="h-3.5 w-3.5 text-teal-300" />
                        <span>أقرب موعد متاح: اليوم 05:30 م</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Two mini ecosystem tiles */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-primary">
                      <FileCheck2 className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-[#0b1c30]">
                      روشتة إلكترونية فورية
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      مرتبطة بالصيدليات المعتمدة
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-[#0b1c30]">
                      مساعد طبي ذكي AI
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      يقرأ تقاريرك الطبية بدقة
                    </p>
                  </div>
                </div>

                {/* Bottom Confirmation Strip */}
                <div className="flex items-center justify-between rounded-xl border border-primary/15 bg-primary/[0.04] px-3.5 py-2.5 text-xs">
                  <span className="flex items-center gap-2 font-semibold text-primary">
                    <CalendarCheck className="h-4 w-4" />
                    تأكيد فوري للحجز دون رسوم إضافية
                  </span>
                  <span className="font-bold text-emerald-700">100% آمن</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Unified Trust Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3, ease: EASE_SMOOTH }}
          className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          {HERO_STATS.map(({ Icon, value, label }) => (
            <div
              key={label}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-lg font-extrabold text-[#0b1c30] sm:text-xl">
                  {value}
                </div>
                <div className="truncate text-xs font-medium text-slate-500">
                  {label}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
