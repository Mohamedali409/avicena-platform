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
