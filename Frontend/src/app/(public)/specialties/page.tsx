import Link from "next/link";
import { SPECIALTIES } from "@/features/home/taxonomy";

export const metadata = {
  title: "التخصصات الطبية — Avicena",
  description: "تصفّح التخصصات الطبية واختر الطبيب المناسب لحالتك.",
};

// Specialties overview — a card per specialty with a short description; each
// opens the doctors listing pre-filtered by that specialty.
export default function SpecialtiesPage() {
  return (
    <div className="min-h-screen bg-transparent text-on-surface">
      <main className="mx-auto max-w-container-max px-margin-mobile pt-6 pb-24 md:px-margin-desktop md:py-12">
        <div className="mb-10 text-center">
          <h1 className="mb-3 text-headline-lg text-on-surface">التخصصات الطبية</h1>
          <p className="mx-auto max-w-2xl text-body-md text-on-surface-variant">
            اختر التخصص المناسب لحالتك وتصفّح نخبة الأطباء والاستشاريين المعتمدين في كل مجال.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SPECIALTIES.map((s) => (
            <div
              key={s.key}
              className="group flex flex-col rounded-2xl border border-outline-variant/30 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover hover:ring-1 hover:ring-primary/25"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/5 text-primary-container transition-all group-hover:scale-110 group-hover:bg-primary-container group-hover:text-white">
                <i className={`fa-solid ${s.faIcon} text-2xl`}></i>
              </div>

              <h2 className="mb-2 text-headline-md text-on-surface">{s.ar}</h2>
              <p className="mb-6 flex-1 text-body-md leading-relaxed text-on-surface-variant">{s.desc}</p>

              <Link
                href={`/doctors?specialty=${s.key}`}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary-container py-3 text-label-md text-white shadow-sm transition-all hover:bg-primary active:scale-[0.98]"
              >
                عرض أطباء {s.ar}
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
