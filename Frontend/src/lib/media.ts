// Resolve an image/media path to a full URL. Local uploads come back as
// `/uploads/xyz` (relative to the API host); Cloudinary/data URIs are absolute.
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/+$/, "");

export const mediaUrl = (path?: string | null): string | undefined => {
  if (!path) return undefined;
  if (
    path.startsWith("http") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
};
