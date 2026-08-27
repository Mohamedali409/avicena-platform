"use client";

import { useState } from "react";
import { JoinModal, type JoinType } from "./JoinModal";

const TABS: { key: JoinType; label: string; icon: string; badge: string; h2: React.ReactNode; p: string; cta: string }[] = [
  {
    key: "doctor",
    label: "طبيب",
    icon: "fa-user-doctor",
    badge: "انضم لشبكة أطباء Avicena",
    h2: <>أنت طبيب؟ <span>مستقبلك يبدأ مع Avicena</span></>,
    p: "انضم إلى شبكة Avicena وعرّف المرضى بخدماتك، وأدر مواعيدك واستشاراتك من منصة واحدة بسهولة واحترافية.",
    cta: "انضم إلينا كطبيب",
  },
  {
    key: "pharmacy",
    label: "صيدلية",
    icon: "fa-prescription-bottle-medical",
    badge: "انضم لشبكة صيدليات Avicena",
    h2: <>صاحب صيدلية؟ <span>وسّع مبيعاتك مع Avicena</span></>,
    p: "اعرض منتجاتك واستقبل الطلبات من آلاف المرضى، وأدِر المخزون والطلبات والتوصيل من لوحة تحكم واحدة.",
    cta: "سجّل صيدليتك",
  },
  {
    key: "lab",
    label: "معمل",
    icon: "fa-flask-vial",
    badge: "انضم لشبكة معامل Avicena",
    h2: <>تمتلك معملاً؟ <span>استقبل الحجوزات مع Avicena</span></>,
    p: "استقبل حجوزات التحاليل، اعرض قائمة تحاليلك وأسعارك، وأرسل النتائج إلكترونيًا لمرضاك بسهولة.",
    cta: "سجّل معملك",
  },
];

export function DesignJoinSection() {
  const [tab, setTab] = useState<JoinType>("doctor");
  const [openType, setOpenType] = useState<JoinType | null>(null);
  const active = TABS.find((t) => t.key === tab)!;

  return (
    <>
      <div className="section-head" style={{ marginBottom: "20px" }}>
        <div className="eyebrow"><i className="fa-solid fa-handshake"></i> انضم إلى Avicena</div>
        <h2>هل أنت مقدّم خدمة صحية؟</h2>
        <p>اختر نوع نشاطك وابدأ استقبال المرضى من خلال منصة Avicena.</p>
      </div>

      <div className="search-tabs" style={{ maxWidth: "560px", margin: "0 auto 22px" }}>
        {TABS.map((t) => (
          <button key={t.key} type="button" className={`search-tab-btn${tab === t.key ? " active" : ""}`} onClick={() => setTab(t.key)}>
            <i className={`fa-solid ${t.icon}`}></i> {t.label}
          </button>
        ))}
      </div>

      <div className="doctor-cta-card">
        <div className="doctor-cta-content">
          <div className="eyebrow doctor-badge"><i className={`fa-solid ${active.icon}`}></i> {active.badge}</div>
          <h2>{active.h2}</h2>
          <p>{active.p}</p>
        </div>
        <div className="doctor-cta-actions">
          <button className="btn-doctor-primary" onClick={() => setOpenType(active.key)}>
            <i className="fa-solid fa-user-plus"></i> {active.cta}
          </button>
        </div>
      </div>

      <JoinModal type={openType} onClose={() => setOpenType(null)} />
    </>
  );
}
