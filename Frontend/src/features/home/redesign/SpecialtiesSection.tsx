"use client";

import Link from "next/link";
import {
  HeartPulse,
  Baby,
  Sparkles,
  Smile,
  Bone,
  Brain,
  Eye,
  Stethoscope,
  Activity,
  Ear,
  Apple,
  Syringe,
  HeartHandshake,
  ArrowLeft,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { SPECIALTIES } from "@/features/home/taxonomy";
import { SectionHeader, FadeInView } from "./SectionHeader";

const ICON_MAP: Record<string, { Icon: LucideIcon; tint: string }> = {
  cardiology: { Icon: HeartPulse, tint: "bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white" },
  pediatrics: { Icon: Baby, tint: "bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white" },
  dermatology: { Icon: Sparkles, tint: "bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white" },
  dentistry: { Icon: Smile, tint: "bg-cyan-50 text-cyan-700 group-hover:bg-cyan-700 group-hover:text-white" },
  orthopedics: { Icon: Bone, tint: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white" },
  neurology: { Icon: Brain, tint: "bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white" },
  psychiatry: { Icon: HeartHandshake, tint: "bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white" },
  ophthalmology: { Icon: Eye, tint: "bg-teal-50 text-teal-700 group-hover:bg-teal-700 group-hover:text-white" },
  internal: { Icon: Stethoscope, tint: "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white" },
  gynecology: { Icon: Activity, tint: "bg-pink-50 text-pink-600 group-hover:bg-pink-600 group-hover:text-white" },
  ent: { Icon: Ear, tint: "bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white" },
  nutrition: { Icon: Apple, tint: "bg-lime-50 text-lime-700 group-hover:bg-lime-700 group-hover:text-white" },
  surgery: { Icon: Syringe, tint: "bg-slate-100 text-slate-700 group-hover:bg-slate-700 group-hover:text-white" },
};

export function SpecialtiesSection() {
  return (
    <section id="specialties" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="التخصصات الطبية"
          icon={<Layers className="h-3.5 w-3.5 text-amber-600" />}
          title="ابحث حسب التخصص الطبي"
          description="اختر التخصص المناسب لحالتك وتصفح أمهر الأطباء والاستشاريين المعتمدين بضغطة واحدة."
        />

        <FadeInView className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {SPECIALTIES.slice(0, 10).map((s) => {
            const cfg = ICON_MAP[s.key] ?? {
              Icon: Stethoscope,
              tint: "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white",
            };
            const Icon = cfg.Icon;

            return (
              <Link
                key={s.key}
                href={`/doctors?specialty=${s.key}`}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_14px_30px_-10px_rgba(0,90,113,0.14)]"
              >
                <div>
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl transition-colors duration-300 ${cfg.tint}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0b1c30] sm:text-[15px]">
                    {s.ar}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {s.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-primary">
                  <span>عرض الأطباء</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                </div>
              </Link>
            );
          })}
        </FadeInView>

        <div className="mt-8 text-center">
          <Link
            href="/specialties"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-[#0b1c30] shadow-xs transition-all hover:border-primary/40 hover:text-primary hover:shadow-sm"
          >
            <span>استعرض جميع التخصصات ({SPECIALTIES.length})</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
