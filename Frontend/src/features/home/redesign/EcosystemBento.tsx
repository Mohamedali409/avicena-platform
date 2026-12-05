"use client";

import Link from "next/link";
import {
  Video,
  CalendarCheck,
  FlaskConical,
  Pill,
  FileText,
  BellRing,
  Sparkles,
  ArrowLeft,
  LayoutGrid,
} from "lucide-react";
import { SectionHeader, FadeInView } from "./SectionHeader";

export function EcosystemBento() {
  return (
    <section id="services" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="منظومة أفيسينا"
          icon={<LayoutGrid className="h-3.5 w-3.5 text-amber-600" />}
          title="كل احتياجاتك الصحية في مكان واحد"
          description="منظومة مترابطة تجمع الأطباء، المعامل، الصيدليات، والملف الطبي الذكي لتمنحك رعاية دقيقة وسريعة."
        />

        <FadeInView className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Featured Telehealth (Span 2) */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#062834] via-[#0a3f50] to-[#0e6b82] p-7 text-white shadow-lg md:col-span-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-12 -top-12 h-48 w-48 rounded-full bg-teal-400/15 blur-2xl"
            />
            <div className="relative z-10">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
                  <Video className="h-6 w-6 text-cyan-200" />
                </div>
                <span className="rounded-full border border-amber-300/30 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
                  فوري 24/7
                </span>
              </div>
              <h3 className="text-xl font-extrabold sm:text-2xl">
                استشارات طبية فورية عن بُعد
              </h3>
              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-cyan-100/85">
                تواصل مع طبيبك المفضل صوت وصورة بدقة عالية من منزلك، مع وصفة
                طبية إلكترونية معتمدة تُرسل لصيدليتك فور انتهاء الجلسة.
              </p>
            </div>
            <Link
              href="/doctors"
              className="relative z-10 mt-6 inline-flex items-center gap-2 text-sm font-bold text-amber-300 transition-colors hover:text-white"
            >
              <span>ابدأ استشارة أونلاين الآن</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          {/* Card 2: Clinic Booking */}
          <div className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0b1c30]">
                حجز عيادات سريع
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                اختر من بين أكثر من 1,200 عيادة ومركز طبي مع تأكيد فوري للموعد
                دون انتظار.
              </p>
            </div>
            <Link
              href="/doctors"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>احجز موعد عيادة</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card 3: Labs */}
          <div className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                  <FlaskConical className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
                  سحب منزلي
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0b1c30]">
                تحاليل ومعامل معتمدة
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                استعرض باقات التحاليل والأسعار واحجز سحب العينات من المنزل بنتائج
                رقمية موثقة.
              </p>
            </div>
            <Link
              href="/labs"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>استعرض المعامل</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card 4: Pharmacy Ecosystem (Span 2) */}
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white to-[#eef8fb] p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md md:col-span-2">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                  <Pill className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  صيدليات وتوصيل
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0b1c30]">
                صيدلية متكاملة وصرف الروشتات أونلاين
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
                ابحث عن الأدوية المتوفرة في أقرب صيدلية، قارن الأسعار، واطلب
                توصيل أدويتك مع متابعة دقيقة للجرعات الدوائية.
              </p>
            </div>
            <Link
              href="/pharmacies"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
            >
              <span>تصفح الصيدليات والمنتجات</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          {/* Card 5: Electronic Health Record + AI */}
          <div className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                  <FileText className="h-6 w-6" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                  <Sparkles className="h-3 w-3" /> مدعوم بـ AI
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0b1c30]">
                الملف الطبي الرقمي
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                سجل صحي موحد يجمع تقاريرك وتحاليلك مع مساعد ذكي يشرح حالتك بناءً
                على تاريخك الطبي.
              </p>
            </div>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>استعرض ملفك</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card 6: Smart Medication Reminders */}
          <div className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                <BellRing className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0b1c30]">
                تذكيرات الأدوية الذكية
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                تنبيهات تلقائية لمواعيد الجرعات الدوائية والفحوصات الوقائية
                الدورية لك ولعائلتك.
              </p>
            </div>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>تفعيل التذكيرات</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </FadeInView>
      </div>
    </section>
  );
}
