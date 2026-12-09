import type { Difficulty, IngredientUnit, RecipeOrigin } from "./types";

export const ORIGIN_LABELS: Record<RecipeOrigin, string> = {
  VIET_NAM: "Việt Nam",
  QUOC_TE: "Quốc tế",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: "Dễ",
  MEDIUM: "Trung bình",
  HARD: "Khó",
};

export const UNIT_LABELS: Record<IngredientUnit, string> = {
  G: "g",
  ML: "ml",
  PIECE: "cái",
  TBSP: "muỗng canh",
  TSP: "muỗng cà phê",
  CUP: "cốc",
  PINCH: "nhúm",
};

/**
 * Định dạng định lượng nguyên liệu theo tỷ lệ khẩu phần bằng dấu phẩy thập phân.
 */
export function formatScaledAmount(
  amount: number,
  servings: number,
  baseServings: number
): string {
  const safeBase = baseServings > 0 ? baseServings : 1;
  const scaled = (amount * servings) / safeBase;
  const normalized = Number(scaled.toFixed(2));
  return normalized.toString().replace(".", ",");
}

/**
 * Định dạng số phút thành chuỗi giờ và phút dễ đọc bằng tiếng Việt.
 */
export function formatMinutesLabel(minutes: number): string {
  if (minutes <= 0) {
    return "0 phút";
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours === 0) {
    return `${remainingMinutes} phút`;
  }
  if (remainingMinutes === 0) {
    return `${hours} giờ`;
  }
  return `${hours} giờ ${remainingMinutes} phút`;
}

/**
 * Định dạng số giây hẹn giờ gợi ý cho từng bước làm bánh.
 */
export function formatTimerHint(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} giây`;
  }
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours} giờ ${minutes} phút` : `${hours} giờ`;
  }
  if (remainingSeconds === 0) {
    return `${minutes} phút`;
  }
  return `${minutes} phút ${remainingSeconds} giây`;
}

/**
 * Chuyển đổi số phút sang định dạng thời lượng ISO 8601 cho schema.org.
 */
export function toIsoDuration(minutes: number): string {
  if (minutes <= 0) {
    return "PT0M";
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours > 0 && remainingMinutes > 0) {
    return `PT${hours}H${remainingMinutes}M`;
  }
  if (hours > 0) {
    return `PT${hours}H`;
  }
  return `PT${remainingMinutes}M`;
}

/**
 * Trích xuất URL nhúng YouTube dùng tên miền youtube-nocookie.com từ liên kết hợp lệ.
 */
export function extractYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/")[2] ?? null;
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/")[2] ?? null;
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube-nocookie.com/embed/${videoId}`;
  } catch {
    return null;
  }
}
