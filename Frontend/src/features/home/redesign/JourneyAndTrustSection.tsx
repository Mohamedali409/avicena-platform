"use client";

import Link from "next/link";
import {
  Ambulance,
  Stethoscope,
  FlaskConical,
  HeartPulse,
  UserPlus,
  Route,
  Medal,
  ShieldCheck,
  Zap,
  Clock,
  Video,
  FileHeart,
  Headphones,
  ArrowLeft,
} from "lucide-react";
import { SectionHeader, FadeInView } from "./SectionHeader";

const HOME_CARE = [
  {
    Icon: Stethoscope,
    tint: "bg-teal-50 text-primary",
    title: "كشف طبي منزلي",
    desc: "زيارة طبيب عام أو استشاري متخصص لمنزلك مع أجهزة الفحص الأساسية.",
    href: "/doctors",
    cta: "طلب طبيب للمنزل",
  },
  {
    Icon: FlaskConical,
    tint: "bg-rose-50 text-rose-600",
    title: "سحب تحاليل منزلية",
    desc: "أخصائي معمل يسحب العينات من المنزل مع تسليم النتائج رقمياً على ملفك.",
    href: "/labs",
    cta: "طلب سحب عينة",
  },
  {
    Icon: HeartPulse,
    tint: "bg-amber-50 text-amber-600",
    title: "رعاية كبار السن",
    desc: "متابعة دورية لقياس الضغط والسكر وتنظيم الجرعات الدوائية بأمان.",
    href: "/doctors",
    cta: "طلب رعاية مخصصة",
  },
  {
    Icon: UserPlus,
    tint: "bg-violet-50 text-violet-600",
    title: "تمريض ورعاية سريرية",
    desc: "طاقم تمريض مؤهل لإعطاء الحقن والمحاليل والعناية بالجروح بعد العمليات.",
    href: "/doctors",
    cta: "طلب طاقم تمريض",
  },
];

const JOURNEY_STEPS = [
  {
    num: "01",
    title: "ابحث وقارن",
    desc: "حدد التخصص والمحافظة وقارن التقييمات وأسعار الكشف بشفافية تامة.",
  },
  {
    num: "02",
    title: "احجز بضغطة",
    desc: "اختر زيارة العيادة أو استشارة فيديو واحصل على تأكيد فوري وتذكير تلقائي.",
  },
  {
    num: "03",
    title: "استشر طبيبك",
    desc: "تواصل في الموعد المحدد واحصل على خطة علاجية وروشتة إلكترونية فورية.",
  },
  {
    num: "04",
    title: "تابع نتائجك وعلاجك",
    desc: "تحاليلك وتقاريرك وأدويتك محفوظة بأمان في ملفك الطبي مع تذكيرات ذكية.",
  },
];

const WHY_CARDS = [
  {
    Icon: ShieldCheck,
    title: "أطباء موثوقون ومرخصون 100%",
    desc: "يتم التحقق بدقة من تراخيص مزاولة المهنة والمؤهلات الأكاديمية لكل طبيب مسجل.",
  },
  {
    Icon: Zap,
    title: "حجز فوري بدون رسوم إضافية",
    desc: "احجز موعدك مباشرة بسعر العيادة الرسمي دون أي مصاريف حجز أو رسوم خفية.",
  },
  {
    Icon: Clock,
    title: "أقل وقت انتظار في العيادة",
    desc: "نظام جدولة ذكي ينسق المواعيد بدقة لتقليل التزاحم ووقت الانتظار إلى أدنى حد.",
  },
  {
    Icon: Video,
    title: "استشارات أونلاين مشفرة",
    desc: "اتصال مرئي مشفر وآمن يوفر عليك مشقة التنقل لحالات المتابعة والاستشارات السريعة.",
  },
  {
    Icon: FileHeart,
    title: "ملف طبي موحد مدى الحياة",
    desc: "وداعاً لفقدان التحاليل والروشتات القديمة، كل تاريخك الصحي منظم ومتاح لك ولطبيبك.",
  },
  {
    Icon: Headphones,
    title: "فريق دعم ورعاية 24/7",
    desc: "فريق خدمة عملاء ورعاية صحية متخصص متاح على مدار الساعة لمساعدتك في أي استفسار.",
  },
];

export function JourneyAndTrustSection() {
  return (
    <>
      {/* Home Care */}
      <section id="home-care" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="الرعاية المنزلية"
            icon={<Ambulance className="h-3.5 w-3.5 text-amber-600" />}
            title="الرعاية الصحية توصلك لحد البيت"
            description="فريق طبي وتمريضي متكامل يصلك أينما كنت لتقديم خدمات الفحص وسحب التحاليل بأعلى درجات الأمان والتعقيم."
          />

          <FadeInView className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOME_CARE.map(({ Icon, tint, title, desc, href, cta }) => (
              <div
                key={title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
              >
                <div>
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${tint}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {desc}
                  </p>
                </div>
                <Link
                  href={href}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <span>{cta}</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </FadeInView>
        </div>
      </section>

      {/* Patient Journey Stepper */}
      <section id="process" className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
            <SectionHeader
              eyebrow="خطوات واضحة"
              icon={<Route className="h-3.5 w-3.5 text-amber-600" />}
              title="رحلتك الصحية مع Avicena"
              description="من أول لحظة تشعر فيها بالحاجة للاستشارة وحتى تمام المتابعة، أربع خطوات واضحة ومترابطة."
            />

            <FadeInView className="relative grid gap-6 md:grid-cols-4">
              {/* Connector line on desktop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-10 right-10 top-7 hidden h-0.5 bg-gradient-to-l from-primary/20 via-primary/40 to-primary/20 md:block"
              />

              {JOURNEY_STEPS.map((st) => (
                <div
                  key={st.num}
                  className="relative flex flex-col items-center text-center"
                >
                  <div className="relative z-10 mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#005a71] to-[#0e7490] text-base font-extrabold text-white shadow-md">
                    {st.num}
                  </div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                    {st.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {st.desc}
                  </p>
                </div>
              ))}
            </FadeInView>
          </div>
        </div>
      </section>

      {/* Why Avicena */}
      <section id="why-us" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="المعايير الطبية"
            icon={<Medal className="h-3.5 w-3.5 text-amber-600" />}
            title="لماذا يثق بنا أكثر من 40,000 مريض؟"
            description="صممنا منصة أفيسينا لتعالج تحديات الحجز والانتظار التقليدية وتقدم رعاية طبية حديثة."
          />

          <FadeInView className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CARDS.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-extrabold text-[#0b1c30]">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {desc}
                </p>
              </div>
            ))}
          </FadeInView>
        </div>
      </section>
    </>
  );
}
