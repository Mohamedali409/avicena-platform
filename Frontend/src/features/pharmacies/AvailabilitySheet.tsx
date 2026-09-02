"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { CatalogItem } from "@/features/pharmacies/api";
import { useCart } from "@/features/pharmacy/cart.store";
import "@/features/home/design/home-design.css";

// Bottom/center sheet listing every pharmacy that stocks a product, cheapest
// first. Prices differ per pharmacy, so the first row is flagged "الأرخص".
export function AvailabilitySheet({
  item,
  onClose,
}: {
  item: CatalogItem;
  onClose: () => void;
}) {
  const router = useRouter();
  const cart = useCart();

  const orderFrom = (o: CatalogItem["offers"][number]) => {
    cart.add(o.pharmacyId, o.pharmacyName, {
      productId: item.product._id,
      name: item.product.name,
      price: o.price,
      image: item.product.image,
    });
    onClose();
    router.push(`/pharmacies/${o.pharmacyId}`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const offers = [...item.offers].sort((a, b) => a.price - b.price);
  const p = item.product;

  return (
    <div className="home-design home-design--bare avail-overlay" onClick={onClose}>
      <div className="avail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="avail-head">
          <div>
            <h3 style={{ fontSize: 19, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>{p.name}</h3>
            <div style={{ fontSize: 13, color: "#64748b" }}>
              {[p.activeIngredient, p.strength].filter(Boolean).join(" · ")}
              {p.requiresPrescription && (
                <span style={{ color: "#dc2626", fontWeight: 700 }}>  · يحتاج روشتة</span>
              )}
            </div>
            <div style={{ fontSize: 13, color: "#0f766e", fontWeight: 700, marginTop: 6 }}>
              متوفر في {item.pharmacyCount} صيدلية
            </div>
          </div>
          <button className="avail-close" onClick={onClose} aria-label="إغلاق">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="avail-body">
          {offers.map((o, i) => (
            <div className="offer-row" key={o.pharmacyId + i}>
              <div className="offer-ph">
                <div className="offer-ph-name">
                  {o.pharmacyName}
                  {i === 0 && offers.length > 1 && <span className="offer-cheapest">الأرخص</span>}
                </div>
                <div className="offer-ph-city">
                  <i className="fa-solid fa-location-dot" style={{ marginInlineEnd: 4 }}></i>
                  {o.city || "—"}
                  {o.delivery && <span style={{ marginInlineStart: 10 }}><i className="fa-solid fa-truck-fast" style={{ marginInlineEnd: 4 }}></i>توصيل</span>}
                  {o.stock > 0 && o.stock <= 20 && (
                    <span style={{ marginInlineStart: 10, color: "#d97706" }}>باقي {o.stock}</span>
                  )}
                </div>
              </div>
              <div className="offer-price">{o.price} <span style={{ fontSize: 13 }}>ج.م</span></div>
              <button
                type="button"
                onClick={() => orderFrom(o)}
                className="btn-book-doc"
                style={{ padding: "8px 14px", flexShrink: 0 }}
              >
                <i className="fa-solid fa-cart-plus"></i>
                <span>اطلب</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
