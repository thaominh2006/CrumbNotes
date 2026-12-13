const DEFAULT_SITE_URL = "http://localhost:3000";

/**
 * Lấy địa chỉ gốc của trang web đã chuẩn hóa (không có dấu gạch chéo ở cuối).
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const rawUrl =
    configured && configured.length > 0 ? configured : DEFAULT_SITE_URL;
  return rawUrl.replace(/\/+$/, "");
}

/**
 * Tạo đối tượng URL an toàn cho trường metadataBase của Next.js.
 */
export function getMetadataBase(): URL {
  try {
    return new URL(getSiteUrl());
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}

/**
 * Dựng URL tuyệt đối từ đường dẫn tương đối hoặc giữ nguyên nếu đã là URL đầy đủ.
 */
export function buildAbsoluteUrl(pathOrUrl: string): string {
  const trimmed = pathOrUrl.trim();
  const siteUrl = getSiteUrl();

  if (!trimmed || trimmed === "/") {
    return siteUrl;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("//")) {
    const protocol = siteUrl.startsWith("https://") ? "https:" : "http:";
    return `${protocol}${trimmed}`;
  }

  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${siteUrl}${normalizedPath}`;
}
