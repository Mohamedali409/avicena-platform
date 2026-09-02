"use client";

import Link from "next/link";
import { DesignBackground } from "./DesignBackground";
import { DesignHeader } from "./DesignHeader";
import { DesignFooter } from "./DesignFooter";
import { DesignHeroSearch } from "./DesignHeroSearch";
import { DesignJoinSection } from "./DesignJoinSection";
import { DesignSpecialtiesGrid } from "./DesignSpecialtiesGrid";
import { DesignDoctorsGrid } from "./DesignDoctorsGrid";
import { MobileBottomNav } from "@/components/public/MobileBottomNav";
import "./home-design.css";

export function HomeDesignStatic() {
  // FAQ accordion — toggle the clicked item's `.active` (design CSS handles the rest).
  const onFaqClick = (e: React.MouseEvent) => {
    const q = (e.target as HTMLElement).closest(".faq-question");
    if (q) q.parentElement?.classList.toggle("active");
  };

  return (
    <div className="home-design">
      {/* STATIC MEDICAL BACKGROUND (REST OF THE PAGE) */}
      <DesignBackground />

      <DesignHeader />

      {/* 2. HERO & MAIN DOCTOR SEARCH EXPERIENCE (UNIFIED SECTION WITH SLIDESHOW & TRUST STATS) */}
      <section className="hero-section" id="hero">
        {/* Hero Background Slideshow (Scoped strictly to Hero) */}
        <div className="hero-slideshow-wrap" aria-hidden="true">
          <div className="hero-slide slide-1"></div>
          <div className="hero-slide slide-2"></div>
          <div className="hero-slide slide-3"></div>
          <div className="hero-slide slide-4"></div>
          <div className="hero-overlay"></div>
        </div>

        <div className="wrap">
          <div className="hero-intro-box">
            <div className="eyebrow"><i className="fa-solid fa-shield-heart"></i> رعاية طبية موثوقة، بين يديك في أي وقت</div>
            <h1>احجز رعايتك الصحية <span>بسهولة وأمان</span></h1>
            <p>ابحث عن الطبيب المناسب، اختر تخصصك، واحجز موعدك في دقائق — كل رعايتك الصحية في مكان واحد من حجز العيادة وحتى استلام الوصفة والتحاليل.</p>
            
            <div className="hero-trust-pills">
              <span className="hero-trust-item"><i className="fa-solid fa-user-check"></i> +1,200 طبيب واستشاري مرخص</span>
              <span className="hero-trust-item"><i className="fa-solid fa-bolt"></i> تأكيد حجز فوري بدون رسوم</span>
              <span className="hero-trust-item"><i className="fa-solid fa-video"></i> استشارات أونلاين 24/7</span>
            </div>
          </div>

          {/* MAIN SEARCH BOX COMPONENT */}
          <DesignHeroSearch />

          {/* UNIFIED HERO TRUST STATISTICS GRID */}
          <div className="hero-stats-grid">
            <div className="trust-stat-card">
              <div className="icon-box"><i className="fa-solid fa-user-doctor"></i></div>
              <div className="num counter" data-target="1200">+1,200</div>
              <div className="lbl">طبيب معتمد ومصرح</div>
            </div>
            <div className="trust-stat-card">
              <div className="icon-box"><i className="fa-solid fa-hospital-user"></i></div>
              <div className="num counter" data-target="40000">+40,000</div>
              <div className="lbl">مريض يتلقون الرعاية</div>
            </div>
            <div className="trust-stat-card">
              <div className="icon-box"><i className="fa-solid fa-stethoscope"></i></div>
              <div className="num counter" data-target="25">25+</div>
              <div className="lbl">تخصص طبي وجراحي</div>
            </div>
            <div className="trust-stat-card">
              <div className="icon-box"><i className="fa-solid fa-star"></i></div>
              <div className="num">4.9 / 5</div>
              <div className="lbl">تقييم ورضا المرضى</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. POPULAR SPECIALTIES */}
      <section className="section" id="specialties">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-layer-group"></i> التخصصات الطبية</div>
            <h2>ابحث حسب التخصص الطبي</h2>
            <p>اختر التخصص المناسب لحالتك وتصفح أمهر الأطباء والاستشاريين المعتمدين.</p>
          </div>

          <DesignSpecialtiesGrid />
        </div>
      </section>

      {/* 5. FEATURED DOCTORS & INTERACTIVE FILTER BAR */}
      <section className="section" id="doctors">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-user-doctor"></i> الأطباء المتاحون</div>
            <h2>الأطباء الأكثر اختياراً</h2>
            <p>اختار الطبيب المناسب حسب التخصص والتقييم وسرعة الاستجابة والموعد المتاح.</p>
          </div>

          <DesignDoctorsGrid />
        </div>
      </section>

      {/* 6. QUICK SERVICES (BENTO GRID) */}
      <section className="section" id="services">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-cubes"></i> منظومة أفيسينا</div>
            <h2>كل احتياجاتك الصحية في مكان واحد</h2>
            <p>خدمات مصممة بأعلى معايير الدقة والسرعة لتمنحك ولعائلتك تجربة صحية متكاملة وسلسة.</p>
          </div>

          <div className="bento-grid">
            {/* Bento 1: Large Featured Remote Consultation */}
            <div className="bento-card span-2 featured-dark">
              <div>
                <div className="svc-icon"><i className="fa-solid fa-video"></i></div>
                <span className="bento-badge" style={{ background: 'rgba(201, 147, 46, 0.2)', color: 'var(--gold-400)' }}>فوري 24/7</span>
                <h3>استشارات طبية فورية عن بُعد</h3>
                <p>تواصل مع طبيبك المفضل صوت وصورة بدقة عالية من راحة منزلك، مع وصفة طبية إلكترونية معتمدة ترسل لصيدليتك المفضلة فور انتهاء الجلسة.</p>
              </div>
              <a href="/doctors" className="svc-link">ابدأ استشارة أونلاين الآن <i className="fa-solid fa-arrow-left"></i></a>
            </div>

            {/* Bento 2: Clinic Booking */}
            <div className="bento-card">
              <div>
                <div className="svc-icon" style={{ background: 'var(--sage-100)', color: 'var(--teal-700)' }}><i className="fa-regular fa-calendar-check"></i></div>
                <h3>حجز عيادات سريع</h3>
                <p>اختر من بين أكثر من 1,200 عيادة ومركز طبي مع تأكيد فوري للموعد.</p>
              </div>
              <a href="/doctors" className="svc-link">احجز موعد عيادة ←</a>
            </div>

            {/* Bento 3: Lab Tests & Reports */}
            <div className="bento-card">
              <span className="bento-badge">سحب منزلي</span>
              <div>
                <div className="svc-icon" style={{ background: 'var(--coral-100)', color: 'var(--coral-500)' }}><i className="fa-solid fa-flask-vial"></i></div>
                <h3>تحاليل وأشعة منزلية</h3>
                <p>سحب العينات وإجراء الفحوصات من منزلك مع نتائج موثقة رقمياً.</p>
              </div>
              <a href="/doctors" className="svc-link">طلب فحص منزلي ←</a>
            </div>

            {/* Bento 4: Large Home Visits */}
            <div className="bento-card span-2">
              <span className="bento-badge" style={{ background: 'var(--gold-100)', color: '#94640A' }}>طوارئ ورعاية</span>
              <div>
                <div className="svc-icon" style={{ background: 'var(--gold-100)', color: 'var(--gold-500)' }}><i className="fa-solid fa-house-chimney-medical"></i></div>
                <h3>زيارات منزلية وطبية متخصصة</h3>
                <p>طبيب استشاري أو أطقم تمريض ورعاية سريرية تصل إلى منزلك خلال 60 دقيقة مجهزة بأحدث أدوات الفحص المتنقلة.</p>
              </div>
              <a href="/doctors" className="svc-link">احجز زيارة طبية لمنزلك <i className="fa-solid fa-arrow-left"></i></a>
            </div>

            {/* Bento 5: Electronic Health Record */}
            <div className="bento-card">
              <div>
                <div className="svc-icon" style={{ background: 'var(--sage-100)', color: 'var(--teal-700)' }}><i className="fa-solid fa-file-medical"></i></div>
                <h3>الملف الطبي الرقمي</h3>
                <p>سجل صحي موحد يجمع تحاليلك، تاريخك المرضي، وأدويتك في مكان واحد.</p>
              </div>
              <a href="/login" className="svc-link">استعرض ملفك ←</a>
            </div>

            {/* Bento 6: Smart Medication Reminders */}
            <div className="bento-card">
              <div>
                <div className="svc-icon" style={{ background: '#EFE9FB', color: '#7C5CC9' }}><i className="fa-solid fa-bell"></i></div>
                <h3>تذكيرات الأدوية الذكية</h3>
                <p>تنبيهات تلقائية لمواعيد الجرعات الدوائية والفحوصات الوقائية الدورية.</p>
              </div>
              <a href="/login" className="svc-link">تفعيل التذكيرات ←</a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ONLINE CONSULTATION (TELEHEALTH SPOTLIGHT) */}
      <section className="section" id="telehealth" style={{ paddingTop: '20px' }}>
        <div className="wrap">
          <div className="telehealth-box">
            <div className="telehealth-copy">
              <div className="eyebrow" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>
                <i className="fa-solid fa-satellite-dish"></i> التطبيب عن بُعد (Telehealth)
              </div>
              <h2>طبيبك معاك أينما كنت.. استشارة فيديو فورية</h2>
              <p>احصل على تشخيص دقيق واستشارة طبية بالفيديو أو الصوت مع نخبة من الاستشاريين بدون عناء الطريق أو الانتظار، مع وصفة علاجية معتمدة قابلة للصرف الفوري.</p>
              
              <div className="telehealth-pillars">
                <div className="pillar-item"><i className="fa-solid fa-circle-check"></i> خصوصية وتشفير كامل (HIPAA)</div>
                <div className="pillar-item"><i className="fa-solid fa-circle-check"></i> روشتة إلكترونية فورية</div>
                <div className="pillar-item"><i className="fa-solid fa-circle-check"></i> متابعة مجانية لمدة 3 أيام</div>
                <div className="pillar-item"><i className="fa-solid fa-circle-check"></i> استشارة صوتية أو مرئية HD</div>
              </div>

              <div className="telehealth-actions">
                <Link href="/doctors" className="btn-tele-primary">
                  <i className="fa-solid fa-video"></i> ابدأ استشارة الآن
                </Link>
                <a href="/doctors" className="btn-tele-ghost">تصفح أطباء الأونلاين</a>
              </div>
            </div>

            {/* Telehealth Mockup Frame */}
            <div className="telehealth-mockup">
              <div className="mock-video-window">
                <div className="video-doc-tag">
                  <span className="status-dot"></span>
                  <span>د. سارة العدوي (متصل)</span>
                </div>
                <div className="video-user-pip"></div>
              </div>
              <div className="video-controls-bar">
                <button className="video-btn" title="كتم الصوت"><i className="fa-solid fa-microphone"></i></button>
                <button className="video-btn" title="الكاميرا"><i className="fa-solid fa-video"></i></button>
                <button className="video-btn end-call" title="إنهاء"><i className="fa-solid fa-phone-slash"></i></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. HOME CARE SECTION */}
      <section className="section" id="home-care">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-truck-medical"></i> الرعاية المنزلية</div>
            <h2>الرعاية الصحية توصلك لحد البيت</h2>
            <p>فريق طبي وتمريضي متكامل يصلك أينما كنت لتقديم خدمات الفحص وسحب التحاليل بأعلى درجات الأمان والتعقيم.</p>
          </div>

          <div className="home-care-grid">
            <div className="home-care-card">
              <div className="home-care-icon"><i className="fa-solid fa-user-doctor"></i></div>
              <h3>كشف طبي منزلي</h3>
              <p>زيارة طبيب عام أو استشاري متخصص لمنزلك مع جهاز فحص وتنفس متنقل.</p>
              <Link href="/doctors" className="search-tag">طلب طبيب للمنزل ←</Link>
            </div>

            <div className="home-care-card">
              <div className="home-care-icon" style={{ background: 'var(--coral-100)', color: 'var(--coral-500)' }}><i className="fa-solid fa-vial"></i></div>
              <h3>سحب تحاليل منزلية</h3>
              <p>أخصائي معمل يسحب العينات من المنزل مع تسليم النتائج موثقة على ملفك.</p>
              <Link href="/labs" className="search-tag">طلب سحب عينة ←</Link>
            </div>

            <div className="home-care-card">
              <div className="home-care-icon" style={{ background: 'var(--gold-100)', color: 'var(--gold-500)' }}><i className="fa-solid fa-heart-pulse"></i></div>
              <h3>رعاية كبار السن</h3>
              <p>متابعة دورية لقياس الضغط والسكر وتغيير الضمادات ومتابعة الجرعات.</p>
              <Link href="/doctors" className="search-tag">طلب رعاية مخصصة ←</Link>
            </div>

            <div className="home-care-card">
              <div className="home-care-icon" style={{ background: '#EFE9FB', color: '#7C5CC9' }}><i className="fa-solid fa-user-nurse"></i></div>
              <h3>تمريض ورعاية سريرية</h3>
              <p>طاقم تمريض مؤهل لإعطاء الحقن والمحاليل والعناية بالجروح بعد العمليات.</p>
              <Link href="/doctors" className="search-tag">طلب طاقم تمريض ←</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PATIENT JOURNEY (TIMELINE) */}
      <section className="section" id="process">
        <div className="wrap">
          <div className="journey-timeline-wrap">
            <div className="section-head" style={{ marginBottom: '20px' }}>
              <div className="eyebrow"><i className="fa-solid fa-route"></i> خطوات واضحة</div>
              <h2>رحلتك الصحية مع Avicena</h2>
              <p>من أول لحظة تشعر فيها بالحاجة للاستشارة وحتى تمام الشفاء، خطوات بسيطة ومترابطة.</p>
            </div>

            <div className="timeline-steps-grid">
              <div className="timeline-step-item">
                <div className="timeline-step-bubble">01</div>
                <h4>ابحث عن الطبيب</h4>
                <p>حدد التخصص والمنطقة والتقييم واكتشف الأطباء المتاحين.</p>
              </div>

              <div className="timeline-step-item">
                <div className="timeline-step-bubble">02</div>
                <h4>اختر التخصص والعيادة</h4>
                <p>تصفح التقييمات، سنوات الخبرة، وأسعار الكشف بشفافية.</p>
              </div>

              <div className="timeline-step-item">
                <div className="timeline-step-bubble">03</div>
                <h4>حدد الموعد</h4>
                <p>اختر بين زيارة العيادة أو استشارة فيديو بالوقت المناسب.</p>
              </div>

              <div className="timeline-step-item">
                <div className="timeline-step-bubble">04</div>
                <h4>احجز بضغطة</h4>
                <p>تأكيد فوري عبر رسالة نصية وتذكير تلقائي قبل الموعد.</p>
              </div>

              <div className="timeline-step-item">
                <div className="timeline-step-bubble">05</div>
                <h4>استشر طبيبك</h4>
                <p>فحص دقيق وخطة علاجية واضحة مع روشتة إلكترونية فورية.</p>
              </div>

              <div className="timeline-step-item">
                <div className="timeline-step-bubble">06</div>
                <h4>تابع نتائجك</h4>
                <p>تقاريرك وفحوصاتك محفوظة بأمان في ملفك الطبي الشخصي.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. WHY AVICENA */}
      <section className="section" id="why-us">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-medal"></i> المعايير الطبية</div>
            <h2>لماذا يثق بنا أكثر من 40,000 مريض؟</h2>
            <p>صممنا منصة أفيسينا لتعالج كل تحديات الحجز والانتظار التقليدية وتقدم رعاية تليق بك.</p>
          </div>

          <div className="why-grid">
            <div className="why-card">
              <div className="why-icon-box"><i className="fa-solid fa-user-shield"></i></div>
              <h3>أطباء موثوقون ومرخصون 100%</h3>
              <p>يتم التحقق بدقة من تراخيص مزاولة المهنة والمؤهلات الأكاديمية لكل طبيب مسجل على المنصة.</p>
            </div>

            <div className="why-card">
              <div className="why-icon-box"><i className="fa-solid fa-bolt"></i></div>
              <h3>حجز فوري بدون رسوم إضافية</h3>
              <p>احجز موعدك مباشرة بسعر العيادة الرسمي بدون أي مصاريف حجز أو رسوم خفية.</p>
            </div>

            <div className="why-card">
              <div className="why-icon-box"><i className="fa-solid fa-stopwatch"></i></div>
              <h3>أقل وقت انتظار في العيادة</h3>
              <p>نظام جدولة ذكي ينسق المواعيد بدقة لتقليل التزاحم ووقت الانتظار إلى أدنى حد.</p>
            </div>

            <div className="why-card">
              <div className="why-icon-box"><i className="fa-solid fa-video"></i></div>
              <h3>استشارات أونلاين مشفرة</h3>
              <p>اتصال مرئي مشفر وآمن يوفر عليك مشقة التنقل لحالات المتابعة والاستشارات السريعة.</p>
            </div>

            <div className="why-card">
              <div className="why-icon-box"><i className="fa-solid fa-file-medical"></i></div>
              <h3>ملف طبي موحد مدى الحياة</h3>
              <p>وداعاً لفقدان التحاليل والروشتات القديمة، كل تاريخك الصحي منظم ومتاح لك ولطبيبك.</p>
            </div>

            <div className="why-card">
              <div className="why-icon-box"><i className="fa-solid fa-headset"></i></div>
              <h3>فريق دعم ورعاية 24/7</h3>
              <p>فريق خدمة عملاء ورعاية صحية متخصص متاح على مدار الساعة لمساعدتك في أي استفسار.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 11. DOCTOR PARTNERSHIP CTA (DARK LUXURY) */}
      <section className="section" id="join-doctors" style={{ paddingTop: '10px' }}>
        <div className="wrap">
          <DesignJoinSection />
        </div>
      </section>

      {/* 12. HEALTHCARE PACKAGES */}
      <section className="section" id="plans">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-gem"></i> باقات الرعاية</div>
            <h2>اشتراكات تناسبك وتناسب عائلتك</h2>
            <p>وفر في تكاليف الرعاية الصحية مع باقات أفيسينا السنوية والشهرية المتميزة.</p>
          </div>

          <div className="plans-billing-toggle">
            <span>الدفع شهرياً</span>
            <div className="toggle-switch-btn" id="billing-toggle">
              <div className="toggle-knob"></div>
            </div>
            <span>الدفع سنوياً <span className="discount-pill">خصم 20% 🔥</span></span>
          </div>

          <div className="plans-strip">
            {/* Basic */}
            <div className="plan-card">
              <div>
                <div className="p-name">الباقة الأساسية</div>
                <div className="p-desc">للأفراد الباحثين عن سهولة الحجز ومتابعة المواعيد.</div>
                <div className="p-price" id="price-basic">مجاناً <span>/ مدى الحياة</span></div>
                <ul>
                  <li><i className="fa-solid fa-circle-check"></i> حجز مواعيد عيادات مجاناً</li>
                  <li><i className="fa-solid fa-circle-check"></i> ملف طبي رقمي شخصي</li>
                  <li><i className="fa-solid fa-circle-check"></i> تذكيرات المواعيد عبر الرسائل</li>
                  <li><i className="fa-solid fa-circle-check"></i> أرشيف الروشتات الإلكترونية</li>
                </ul>
              </div>
              <Link href="/register" className="p-cta">ابدأ مجاناً الآن</Link>
            </div>

            {/* Premium (Featured) */}
            <div className="plan-card popular">
              <span className="badge">الأكثر اختياراً</span>
              <div>
                <div className="p-name">الباقة المتميزة (Premium)</div>
                <div className="p-desc">للأفراد الباحثين عن رعاية صحية مستمرة واستشارات غير محدودة.</div>
                <div className="p-price" id="price-premium">299 ج.م <span className="period-text">/ شهرياً</span></div>
                <ul>
                  <li><i className="fa-solid fa-circle-check"></i> كل مزايا الباقة الأساسية</li>
                  <li><i className="fa-solid fa-circle-check"></i> استشارات فيديو غير محدودة شهرياً</li>
                  <li><i className="fa-solid fa-circle-check"></i> أولوية في الرد الطبي خلال 5 دقائق</li>
                  <li><i className="fa-solid fa-circle-check"></i> خصم 20% على التحاليل المنزلية</li>
                  <li><i className="fa-solid fa-circle-check"></i> مدير رعاية صحية شخصي</li>
                </ul>
              </div>
              <Link href="/register" className="p-cta">اشترك في بريميوم</Link>
            </div>

            {/* Family */}
            <div className="plan-card">
              <div>
                <div className="p-name">باقة العائلة المتكاملة</div>
                <div className="p-desc">تغطية شاملة لكل أفراد الأسرة في اشتراك واحد موحد.</div>
                <div className="p-price" id="price-family">599 ج.م <span className="period-text">/ شهرياً</span></div>
                <ul>
                  <li><i className="fa-solid fa-circle-check"></i> يشمل حتى 5 أفراد من العائلة</li>
                  <li><i className="fa-solid fa-circle-check"></i> جميع مميزات باقة بريميوم لكل فرد</li>
                  <li><i className="fa-solid fa-circle-check"></i> زيارة كشف منزلي مجانية سنوياً</li>
                  <li><i className="fa-solid fa-circle-check"></i> فحص دوري شامل مجاني لجميع الأفراد</li>
                  <li><i className="fa-solid fa-circle-check"></i> خط ساخن مخصص للطوارئ 24/7</li>
                </ul>
              </div>
              <Link href="/register" className="p-cta">اشترك للعائلة</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 13. TESTIMONIALS */}
      <section className="section" id="testimonials">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-comments"></i> تجارب المرضى</div>
            <h2>ماذا يقول مرضانا عن تجربتهم؟</h2>
            <p>آراء وتجارب حقيقية من مرضى وثقوا في منصة أفيسينا لرعايتهم ورعاية عائلاتهم.</p>
          </div>

          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div>
                <div className="testi-stars">
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                </div>
                <p className="testi-quote">"حجزت مع د. حسام عثمان خلال أقل من دقيقتين. الموعد في العيادة كان دقيقاً جداً وبدون أي تأخير، والروشتة نزلت على التطبيق مباشرة. تجربة راقية ومريحة جداً."</p>
              </div>
              <div className="testi-patient-row">
                <div className="testi-user">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80" alt="أحمد رضوان" className="testi-avatar" loading="lazy" />
                  <div>
                    <div className="testi-name">أحمد رضوان</div>
                    <div className="testi-meta">حجز عيادة قلب — القاهرة</div>
                  </div>
                </div>
                <span className="verified-badge"><i className="fa-solid fa-circle-check"></i> مريض موثّق</span>
              </div>
            </div>

            <div className="testimonial-card">
              <div>
                <div className="testi-stars">
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                </div>
                <p className="testi-quote">"الاستشارة بالفيديو مع دكتورة سارة أنقذتني في وقت متأخر لما ابني كان تعبان. الدكتورة طمنتنا وكتبت العلاج والصيدلية وصلته لحد البيت. خدمة لا غنى عنها."</p>
              </div>
              <div className="testi-patient-row">
                <div className="testi-user">
                  <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&h=120&q=80" alt="نهى عبد الرحمن" className="testi-avatar" loading="lazy" />
                  <div>
                    <div className="testi-name">نهى عبد الرحمن</div>
                    <div className="testi-meta">استشارة أونلاين — الجيزة</div>
                  </div>
                </div>
                <span className="verified-badge"><i className="fa-solid fa-circle-check"></i> مريض موثّق</span>
              </div>
            </div>

            <div className="testimonial-card">
              <div>
                <div className="testi-stars">
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                  <i className="fa-solid fa-star"></i>
                </div>
                <p className="testi-quote">"الملف الطبي الموحد فكرة عبقرية، كل تحاليل والدي القديمة والجديدة موجودة فيه، وأي دكتور يطلبها بنفتحها من الموبايل في ثواني. وفرت علينا مجهود كبير."</p>
              </div>
              <div className="testi-patient-row">
                <div className="testi-user">
                  <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80" alt="محمود توفيق" className="testi-avatar" loading="lazy" />
                  <div>
                    <div className="testi-name">محمود توفيق</div>
                    <div className="testi-meta">مشترك باقة العائلة — الإسكندرية</div>
                  </div>
                </div>
                <span className="verified-badge"><i className="fa-solid fa-circle-check"></i> مريض موثّق</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 14. APP PROMOTION */}
      <section className="section" id="app-promo" style={{ paddingTop: '10px' }}>
        <div className="wrap">
          <div className="app-promo-box">
            <div className="app-promo-copy">
              <div className="eyebrow" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>
                <i className="fa-solid fa-mobile-screen"></i> تطبيق الهاتف
              </div>
              <h2>رعايتك الصحية في جيبك.. حمّل تطبيق Avicena</h2>
              <p>احجز مواعيدك، تواصل مع أطبائك بالفيديو، واستلم نتائج التحاليل والتذكيرات الدوائية فوراً عبر تطبيقنا المتاح لأجهزة iOS و Android.</p>
              
              <div className="app-download-buttons">
                <a href="#" className="btn-store">
                  <i className="fa-brands fa-apple"></i>
                  <div>
                    <div className="small-text">Download on the</div>
                    <div className="big-text">App Store</div>
                  </div>
                </a>

                <a href="#" className="btn-store">
                  <i className="fa-brands fa-google-play"></i>
                  <div>
                    <div className="small-text">GET IT ON</div>
                    <div className="big-text">Google Play</div>
                  </div>
                </a>
              </div>
            </div>

            <div className="phone-mockup-frame">
              <div className="phone-inner-screen">
                <div className="phone-header-bar">
                  <span>Avicena</span>
                  <i className="fa-solid fa-bell" style={{ color: 'var(--teal-700)' }}></i>
                </div>
                <div className="phone-app-search">
                  <i className="fa-solid fa-magnifying-glass"></i>
                  <span>ابحث عن طبيب أو تخصص...</span>
                </div>
                <div style={{ fontWeight: '800', fontSize: '11px', marginTop: '4px' }}>الموعد القادم:</div>
                <div className="phone-doctor-mini-card">
                  <img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=80&q=80" alt="د. حسام" />
                  <div>
                    <div style={{ fontWeight: '800', fontSize: '10.5px' }}>د. حسام عثمان</div>
                    <div style={{ color: 'var(--slate-400)', fontSize: '9px' }}>غداً 10:30 ص — عيادة</div>
                  </div>
                </div>
                <div style={{ fontWeight: '800', fontSize: '11px', marginTop: '4px' }}>النتائج والروشتات:</div>
                <div className="phone-doctor-mini-card">
                  <i className="fa-solid fa-file-medical" style={{ color: 'var(--teal-600)', fontSize: '16px' }}></i>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '10px' }}>روشتة إلكترونية معتمدة</div>
                    <div style={{ color: 'var(--slate-400)', fontSize: '8.5px' }}>جاهزة للصرف من الصيدلية</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 15. FAQ ACCORDION */}
      <section className="section" id="faq">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow"><i className="fa-solid fa-circle-question"></i> إجابات واضحة</div>
            <h2>الأسئلة الشائعة</h2>
            <p>كل ما تود معرفته حول كيفية استخدام المنصة وحجز المواعيد وحماية بياناتك.</p>
          </div>

          <div className="faq-accordion-wrap" onClick={onFaqClick}>
            <div className="faq-item active">
              <div className="faq-question">
                <span>كيف أحجز موعد مع طبيب على منصة أفيسينا؟</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                يمكنك البحث في شريط البحث الرئيسي باسم الطبيب أو التخصص أو المنطقة، ثم اختيار الطبيب المناسب وتحديد الموعد واليوم المناسب لك، ثم الضغط على "احجز موعد" وسيصلك تأكيد فوري عبر رسالة نصية وتطبيق الهاتف.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-question">
                <span>هل يمكنني حجز استشارة طبية أونلاين عبر الفيديو؟</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                نعم بالتأكيد! توفر منصة أفيسينا استشارات مرئية وصوتية عالية الدقة ومحمية بالكامل، وتتيح لك التحدث مع الطبيب وشرح الأعراض، واستلام روشتة إلكترونية معتمدة قابلة للصرف الفوري.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-question">
                <span>هل يمكنني إلغاء أو تعديل موعد الحجز؟</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                نعم، يمكنك إلغاء الموعد أو تغيير توقيته بسهولة من خلال حسابك على المنصة أو عبر الرابط المرسل في رسالة التأكيد النصية، وذلك بدون أي رسوم إضافية قبل الموعد بساعتين على الأقل.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-question">
                <span>كيف أستعرض تقاريري الطبية ونتائج التحاليل؟</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                تُحفظ جميع نتائج التحاليل والأشعة والروشتات تلقائياً في "ملفك الطبي الرقمي" داخل حسابك، وتكون مرتبة زمنياً ويمكنك تحميلها كملفات PDF أو مشاركتها بأمان مع طبيبك المعالج.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-question">
                <span>هل بياناتي الصحية وملفي الطبي في أمان وخصوصية؟</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                نولي أمان بياناتك الأولوية القصوى. جميع السجلات والبيانات الصحية مشفرة بالكامل طبقاً لأحدث معايير الأمان الصحية الدولية (HIPAA)، ولا يمكن لأي طرف الاطلاع عليها إلا بموافقتك الصريحة.
              </div>
            </div>

            <div className="faq-item">
              <div className="faq-question">
                <span>هل يمكنني إضافة أفراد عائلتي وحجز مواعيد لهم؟</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                نعم، تتيح لك المنصة إضافة ملفات فرعية لأفراد أسرتك (الأطفال، الوالدين، الزوج/الزوجة) وإدارة حجوزاتهم ومتابعة ملفاتهم الصحية بكل سهولة من حساب رئيسي واحد.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 16. FINAL CALL TO ACTION */}
      <section className="section" style={{ paddingTop: '10px' }}>
        <div className="wrap">
          <div className="final-cta-box">
            <div>
              <h2>ابدأ رحلتك الصحية مع Avicena اليوم</h2>
              <p>ابحث عن الطبيب المناسب، احجز موعدك في دقائق، واستمتع برعاية طبية متكاملة ترتقي بحياتك وحياة أسرتك.</p>
            </div>
            <div className="final-cta-actions">
              <Link href="/doctors" className="btn-gold-cta">
                <i className="fa-solid fa-magnifying-glass"></i>
                <span>ابحث عن طبيب</span>
              </Link>
              <Link href="/register" className="btn-outline-cta">إنشاء حساب مجاني</Link>
            </div>
          </div>
        </div>
      </section>

      <DesignFooter />
      <MobileBottomNav />
    </div>
  );
}
