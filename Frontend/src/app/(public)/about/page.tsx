import Link from "next/link";

export const metadata = {
  title: "من نحن — Avicena",
  description: "عن منصة ابن سينا للرعاية الصحية عن بُعد — رؤيتنا وخدماتنا.",
};

const STATS = [
  { icon: "stethoscope", value: "+1,200", label: "طبيب واستشاري معتمد" },
  { icon: "groups", value: "+40,000", label: "مريض يتلقّون الرعاية" },
  { icon: "medical_services", value: "13", label: "تخصصًا طبيًا" },
  { icon: "star", value: "4.9/5", label: "تقييم ورضا المرضى" },
];

const SERVICES = [
  { icon: "calendar_month", title: "حجز الأطباء", body: "احجز موعدك في العيادة أو استشارة أونلاين خلال دقائق مع نخبة الأطباء." },
  { icon: "videocam", title: "استشارات عن بُعد", body: "تواصل مباشر بالفيديو مع طبيبك عبر اتصال مشفّر وآمن يضمن خصوصيتك." },
  { icon: "biotech", title: "المعامل والتحاليل", body: "احجز تحاليلك من أفضل المعامل المعتمدة واستلم نتائجك إلكترونيًا." },
  { icon: "local_pharmacy", title: "الصيدليات", body: "اصرف وصفتك من أقرب صيدلية مع توصيل سريع للأدوية حتى باب منزلك." },
  { icon: "folder_shared", title: "ملف طبي ذكي", body: "كل تقاريرك وفحوصاتك ووصفاتك في مكان واحد آمن يمكنك الوصول إليه دائمًا." },
  { icon: "verified_user", title: "أطباء موثّقون", body: "جميع الأطباء والمراكز معتمدون ومُتحقَّق منهم لضمان أعلى معايير الجودة." },
];

const VALUES = [
  { icon: "bolt", title: "سرعة وسهولة", body: "حجز فوري بدون انتظار، وتجربة استخدام بسيطة على الموبايل والويب." },
  { icon: "lock", title: "خصوصية وأمان", body: "بياناتك الطبية محمية ومشفّرة، ولا تتم مشاركتها إلا بموافقتك." },
  { icon: "favorite", title: "رعاية تهتم بك", body: "نضع صحتك أولًا — متابعة دقيقة قبل وبعد الزيارة لضمان أفضل رعاية." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-transparent text-on-surface">
      <main className="mx-auto max-w-container-max px-margin-mobile pt-6 pb-24 md:px-margin-desktop md:py-12">
        {/* Intro */}
        <section className="mb-14 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-container text-white">
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>health_and_safety</span>
          </div>
          <h1 className="mb-4 text-headline-lg text-on-surface">عن منصة ابن سينا</h1>
          <p className="mx-auto max-w-3xl text-body-lg leading-relaxed text-on-surface-variant">
            ابن سينا (Avicena) منصة رعاية صحية متكاملة تجمع نخبة الأطباء والمعامل والصيدليات في مكان واحد،
            لتقدّم لك ولعائلتك تجربة علاجية سلسة وآمنة — من حجز العيادة والاستشارة عن بُعد، وحتى استلام الوصفة والتحاليل.
          </p>
        </section>

        {/* Stats */}
        <section className="mb-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-2xl border border-outline-variant/30 bg-white p-6 text-center shadow-card">
              <span className="material-symbols-outlined mb-2 text-3xl text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
              <p className="text-headline-lg font-bold text-primary">{s.value}</p>
              <p className="mt-1 text-caption text-on-surface-variant">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Mission */}
        <section className="mb-16 overflow-hidden rounded-3xl bg-primary-container p-8 text-white md:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-headline-lg text-white">رؤيتنا</h2>
            <p className="text-body-lg leading-relaxed opacity-95">
              أن نجعل الرعاية الصحية المتميزة في متناول كل شخص، في أي وقت ومن أي مكان — عبر دمج التكنولوجيا
              المتطورة بالخبرة الطبية الموثوقة، لتصبح صحتك ومتابعتها أسهل وأأمن من أي وقت مضى.
            </p>
          </div>
        </section>

        {/* Services */}
        <section className="mb-16">
          <div className="mb-10 text-center">
            <h2 className="mb-2 text-headline-lg text-on-surface">ماذا نقدّم؟</h2>
            <p className="text-body-md text-on-surface-variant">خدمات مصممة بأعلى معايير الدقة والسرعة.</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <div key={s.title} className="group rounded-2xl border border-outline-variant/30 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/5 text-primary-container transition-all group-hover:bg-primary-container group-hover:text-white">
                  <span className="material-symbols-outlined text-3xl">{s.icon}</span>
                </div>
                <h3 className="mb-2 text-headline-md text-on-surface">{s.title}</h3>
                <p className="text-body-md leading-relaxed text-on-surface-variant">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Values */}
        <section className="mb-16">
          <div className="mb-10 text-center">
            <h2 className="mb-2 text-headline-lg text-on-surface">لماذا ابن سينا؟</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className="flex flex-col items-center rounded-2xl border border-outline-variant/30 bg-white p-8 text-center shadow-card">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/5 text-primary-container">
                  <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>{v.icon}</span>
                </div>
                <h3 className="mb-2 text-headline-md text-on-surface">{v.title}</h3>
                <p className="text-body-md leading-relaxed text-on-surface-variant">{v.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-inverse-surface p-8 text-center text-white md:flex-row md:p-12 md:text-right">
          <div className="max-w-xl">
            <h2 className="mb-3 text-headline-lg text-white">ابدأ رحلتك الصحية اليوم</h2>
            <p className="text-body-md opacity-90">اكتشف نخبة الأطباء واحجز موعدك أو استشارتك في دقائق.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/doctors" className="rounded-xl bg-white px-8 py-3.5 font-bold text-primary shadow-lg transition-transform hover:scale-105">تصفّح الأطباء</Link>
            <Link href="/specialties" className="rounded-xl border border-white/40 px-8 py-3.5 font-bold text-white transition-colors hover:bg-white/10">التخصصات</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
