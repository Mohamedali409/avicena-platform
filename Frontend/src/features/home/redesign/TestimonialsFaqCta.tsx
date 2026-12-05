/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquareQuote,
  Star,
  BadgeCheck,
  HelpCircle,
  ChevronDown,
  Search,
  ArrowLeft,
} from "lucide-react";
import { SectionHeader, FadeInView, EASE_SMOOTH } from "./SectionHeader";

const TESTIMONIALS = [
  {
    quote:
      "حجزت مع د. حسام عثمان خلال أقل من دقيقتين. الموعد في العيادة كان دقيقاً جداً وبدون أي تأخير، والروشتة نزلت على التطبيق مباشرة. تجربة راقية ومريحة جداً.",
    name: "أحمد رضوان",
    meta: "حجز عيادة قلب — القاهرة",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
  },
  {
    quote:
      "الاستشارة بالفيديو مع دكتورة سارة أنقذتني في وقت متأخر لما ابني كان تعبان. الدكتورة طمنتنا وكتبت العلاج والصيدلية وصلته لحد البيت. خدمة لا غنى عنها.",
    name: "نهى عبد الرحمن",
    meta: "استشارة أونلاين — الجيزة",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&h=120&q=80",
  },
  {
    quote:
      "الملف الطبي الموحد فكرة عبقرية، كل تحاليل والدي القديمة والجديدة موجودة فيه، وأي دكتور يطلبها بنفتحها من الموبايل في ثواني. وفرت علينا مجهود كبير.",
    name: "محمود توفيق",
    meta: "مشترك باقة العائلة — الإسكندرية",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80",
  },
];

const FAQS = [
  {
    q: "كيف أحجز موعد مع طبيب على منصة أفيسينا؟",
    a: 'يمكنك البحث في شريط البحث الرئيسي باسم الطبيب أو التخصص أو المحافظة، ثم اختيار الطبيب المناسب وتحديد الموعد واليوم المناسب لك، ثم الضغط على "احجز موعد" وسيصلك تأكيد فوري.',
  },
  {
    q: "هل يمكنني حجز استشارة طبية أونلاين عبر الفيديو؟",
    a: "نعم بالتأكيد! توفر منصة أفيسينا استشارات مرئية وصوتية عالية الدقة ومحمية بالكامل، وتتيح لك التحدث مع الطبيب وشرح الأعراض، واستلام روشتة إلكترونية معتمدة قابلة للصرف الفوري.",
  },
  {
    q: "هل يمكنني إلغاء أو تعديل موعد الحجز؟",
    a: "نعم، يمكنك إلغاء الموعد أو تغيير توقيته بسهولة من خلال حسابك على المنصة بدون أي رسوم إضافية قبل الموعد بساعتين على الأقل.",
  },
  {
    q: "كيف أستعرض تقاريري الطبية ونتائج التحاليل؟",
    a: 'تُحفظ جميع نتائج التحاليل والأشعة والروشتات تلقائياً في "ملفك الطبي الرقمي" داخل حسابك، مرتبة زمنياً ويمكنك تحميلها كملفات PDF أو مشاركتها بأمان مع طبيبك المعالج.',
  },
  {
    q: "هل بياناتي الصحية وملفي الطبي في أمان وخصوصية؟",
    a: "نولي أمان بياناتك الأولوية القصوى. جميع السجلات والبيانات الصحية مشفرة بالكامل طبقاً لأحدث معايير الأمان الصحية الدولية، ولا يمكن لأي طرف الاطلاع عليها إلا بموافقتك.",
  },
  {
    q: "هل يمكنني إضافة أفراد عائلتي وحجز مواعيد لهم؟",
    a: "نعم، تتيح لك باقة العائلة إدارة حجوزات أفراد أسرتك ومتابعة ملفاتهم الصحية بكل سهولة من حساب رئيسي واحد.",
  },
];

export function TestimonialsFaqCta() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* Testimonials */}
      <section
        id="testimonials"
        className="border-y border-slate-200/70 bg-white/70 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="تجارب المرضى"
            icon={<MessageSquareQuote className="h-3.5 w-3.5 text-amber-600" />}
            title="ماذا يقول مرضانا عن تجربتهم؟"
            description="آراء وتجارب حقيقية من مرضى وثقوا في منصة أفيسينا لرعايتهم ورعاية عائلاتهم."
          />

          <FadeInView className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="mb-4 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <blockquote className="text-sm leading-relaxed text-slate-700">
                    “{t.quote}”
                  </blockquote>
                </div>

                <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      loading="lazy"
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-sm font-extrabold text-[#0b1c30]">
                        {t.name}
                      </div>
                      <div className="text-xs text-slate-500">{t.meta}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    موثّق
                  </span>
                </figcaption>
              </figure>
            ))}
          </FadeInView>
        </div>
      </section>

      {/* Accessible FAQ Accordion */}
      <section id="faq" className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="إجابات واضحة"
            icon={<HelpCircle className="h-3.5 w-3.5 text-amber-600" />}
            title="الأسئلة الشائعة"
            description="كل ما تود معرفته حول كيفية استخدام المنصة وحجز المواعيد وحماية بياناتك."
          />

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                    isOpen
                      ? "border-primary/40 shadow-sm"
                      : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right text-sm font-extrabold text-[#0b1c30] sm:px-6 sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-slate-100 px-5 pb-5 pt-3 text-xs leading-relaxed text-slate-600 sm:px-6 sm:text-sm">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Call To Action */}
      <section className="pb-16 pt-4 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInView className="relative overflow-hidden rounded-[28px] bg-gradient-to-l from-[#005a71] via-[#0a4b5c] to-[#062834] p-8 text-white shadow-xl sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 h-60 w-60 rounded-full bg-teal-300/15 blur-3xl"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-extrabold sm:text-3xl">
                  ابدأ رحلتك الصحية مع Avicena اليوم
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-cyan-100/85 sm:text-base">
                  ابحث عن الطبيب المناسب، احجز موعدك في دقائق، واستمتع برعاية
                  طبية متكاملة ترتقي بحياتك وحياة أسرتك.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/doctors"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#0b1c30] shadow-lg transition-all hover:bg-amber-300 active:scale-[0.98]"
                >
                  <Search className="h-4 w-4" />
                  <span>ابحث عن طبيب</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <span>إنشاء حساب مجاني</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </FadeInView>
        </div>
      </section>
    </>
  );
}
