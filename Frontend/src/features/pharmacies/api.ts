import { api } from "@/lib/api/client";

// Public pharmacy browse — GET /api/v1/pharmacy → { pharmacies }.
export interface Pharmacy {
  _id: string;
  pharmacyName: string;
  image?: string;
  phone?: string;
  address?: { line1?: string; line2?: string; city?: string };
  description?: string;
  isVerified?: boolean;
  workingHours?: { from?: string; to?: string };
  delivery?: { available?: boolean; fee?: number; minOrder?: number; etaMinutes?: number };
  pickup?: { available?: boolean };
  rating?: { average?: number; count?: number };
}

export const getPharmacies = async (): Promise<Pharmacy[]> => {
  try {
    const { data } = await api.get("/api/v1/pharmacy");
    return (data.pharmacies ?? data.data ?? []) as Pharmacy[];
  } catch {
    return [];
  }
};

// Single pharmacy (storefront header) — GET /api/v1/pharmacy/:id.
export const getPharmacy = async (id: string): Promise<Pharmacy | null> => {
  try {
    const { data } = await api.get(`/api/v1/pharmacy/${id}`);
    return (data.pharmacy ?? data.data ?? null) as Pharmacy | null;
  } catch {
    return null;
  }
};

// ── Product catalog with availability ──────────────────────
// GET /api/v1/pharmacy/inventory/catalog — one row per product, with the
// cheapest price and the list of pharmacies that stock it.
export interface CatalogProductInfo {
  _id: string;
  name: string;
  activeIngredient?: string;
  category?: string;
  strength?: string;
  manufacturer?: string;
  image?: string;
  description?: string;
  referencePrice?: number;
  requiresPrescription?: boolean;
}
export interface CatalogOffer {
  pharmacyId: string;
  pharmacyName: string;
  city?: string;
  image?: string;
  price: number;
  stock: number;
  delivery?: boolean;
}
export interface CatalogItem {
  _id: string; // productId
  product: CatalogProductInfo;
  minPrice: number;
  maxPrice: number;
  pharmacyCount: number;
  offers: CatalogOffer[];
}
export interface CatalogQuery {
  q?: string;
  category?: string;
  governorate?: string;
  pharmacyId?: string;
  rx?: boolean;
  page?: number;
  limit?: number;
}

export const getProductCatalog = async (
  f: CatalogQuery,
): Promise<{ items: CatalogItem[]; total: number }> => {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.category) params.set("category", f.category);
  if (f.governorate) params.set("governorate", f.governorate);
  if (f.pharmacyId) params.set("pharmacyId", f.pharmacyId);
  if (f.rx != null) params.set("rx", String(f.rx));
  params.set("page", String(f.page ?? 1));
  params.set("limit", String(f.limit ?? 12));
  try {
    const { data } = await api.get(
      `/api/v1/pharmacy/inventory/catalog?${params.toString()}`,
    );
    return { items: (data.items ?? []) as CatalogItem[], total: data.total ?? 0 };
  } catch {
    return { items: [], total: 0 };
  }
};

// Product detail + all pharmacies stocking it.
export interface ProductOffer extends CatalogOffer {
  deliveryFee?: number;
  etaMinutes?: number;
  pickup?: boolean;
  workingHours?: { from?: string; to?: string };
  rating?: { average?: number; count?: number };
}
export interface ProductDetail {
  product: CatalogProductInfo;
  offers: ProductOffer[];
}

export const getProductDetail = async (
  id: string,
  governorate?: string,
): Promise<ProductDetail | null> => {
  const qs = governorate ? `?governorate=${encodeURIComponent(governorate)}` : "";
  try {
    const { data } = await api.get(
      `/api/v1/pharmacy/inventory/product/${id}${qs}`,
    );
    if (!data.product) return null;
    return { product: data.product, offers: data.offers ?? [] } as ProductDetail;
  } catch {
    return null;
  }
};

export const getCatalogFilters = async (): Promise<{ categories: string[] }> => {
  try {
    const { data } = await api.get(
      "/api/v1/pharmacy/inventory/catalog/filters",
    );
    return { categories: (data.categories ?? []) as string[] };
  } catch {
    return { categories: [] };
  }
};
