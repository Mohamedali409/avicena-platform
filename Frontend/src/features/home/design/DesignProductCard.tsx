/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import type { CatalogItem } from "@/features/pharmacies/api";
import { mediaUrl } from "@/lib/media";

const FALLBACK = "https://placehold.co/500x500/e0f2f1/0e7490?text=%F0%9F%92%8A";

const prodImg = (raw?: string) => {
  const s = raw?.trim();
  if (s && !s.startsWith("data:")) return mediaUrl(s) ?? s;
  return FALLBACK;
};

// Catalog product card (design style). Shows the cheapest price and how many
// pharmacies stock it; the button opens the availability sheet.
export function DesignProductCard({
  item,
  onSelect,
}: {
  item: CatalogItem;
  onSelect: (item: CatalogItem) => void;
}) {
  const p = item.product;
  return (
    <div className="doctor-card product-card">
      <Link href={`/pharmacies/products/${p._id}`} className="product-media" style={{ display: "block" }}>
        <img
          src={prodImg(p.image)}
          alt={p.name}
          className="product-media-img"
          loading="lazy"
          onError={(e) => {
            const t = e.currentTarget;
            if (t.dataset.fb) return;
            t.dataset.fb = "1";
            t.src = FALLBACK;
          }}
        />
        {p.requiresPrescription && (
          <span className="product-badge product-badge-rx">
            <i className="fa-solid fa-file-prescription"></i> بروشتة
          </span>
        )}
        {p.category && <span className="product-badge product-badge-cat">{p.category}</span>}
      </Link>

      <div className="doc-card-header">
        <div className="doc-main-info" style={{ flex: 1 }}>
          <Link href={`/pharmacies/products/${p._id}`} className="doc-name" style={{ display: "block" }}>{p.name}</Link>
          <div className="doc-title-spec">
            {[p.activeIngredient, p.strength].filter(Boolean).join(" · ") || "—"}
          </div>
        </div>
      </div>

      <div className="doc-card-body">
        <div className="doc-info-item">
          <i className="fa-solid fa-store"></i>
          <span>
            متوفر في <strong>{item.pharmacyCount}</strong> صيدلية
          </span>
        </div>
        {p.manufacturer && (
          <div className="doc-info-item">
            <i className="fa-solid fa-industry"></i>
            <span>{p.manufacturer}</span>
          </div>
        )}
      </div>

      <div className="doc-card-footer">
        <div className="product-price-row">
          <span className="product-price-label">يبدأ من</span>
          <span className="product-price">
            {item.minPrice} <span className="product-price-cur">ج.م</span>
          </span>
        </div>
        <div className="doc-card-actions">
          <button className="btn-book-doc" style={{ flex: 1 }} onClick={() => onSelect(item)}>
            <i className="fa-solid fa-store"></i>
            <span>عرض الصيدليات</span>
          </button>
        </div>
      </div>
    </div>
  );
}
