import type {
  Difficulty,
  IngredientUnit,
  RecipeOrigin,
  RecipeStatus,
} from "./types";

export const ORIGIN_LABELS: Record<RecipeOrigin, string> = {
  VIET_NAM: "Việt Nam",
  QUOC_TE: "Quốc tế",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: "Dễ",
  MEDIUM: "Trung bình",
  HARD: "Khó",
};

export const STATUS_LABELS: Record<RecipeStatus, string> = {
  DRAFT: "Bản nháp",
  PUBLISHED: "Đã đăng",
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
 * Định dạng số giây đếm ngược thành mm:ss hoặc h:mm:ss khi từ 1 giờ trở lên.
 */
export function formatCountdown(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  const paddedMinutes = String(minutes).padStart(2, "0");
  const paddedSeconds = String(seconds).padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${paddedMinutes}:${paddedSeconds}`;
  }
  return `${paddedMinutes}:${paddedSeconds}`;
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

/**
 * Định dạng chuỗi thời gian ISO từ backend thành dd/MM/yyyy HH:mm theo giờ Việt Nam.
 */
export function formatDateTimeVi(value: string | null | undefined): string {
  if (!value) {
    return "-";
  }

  const trimmed = value.trim();
  const hasExplicitTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  if (!hasExplicitTimezone) {
    const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(trimmed);
    if (match) {
      const [, year, month, day, hour, minute] = match;
      return `${day}/${month}/${year} ${hour}:${minute}`;
    }
  }

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    return trimmed;
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const byType = new Map(parts.map((part) => [part.type, part.value]));
  return `${byType.get("day")}/${byType.get("month")}/${byType.get("year")} ${byType.get("hour")}:${byType.get("minute")}`;
}

/**
 * Trích xuất mã video YouTube từ liên kết hợp lệ, trả về null nếu không nhận dạng được.
 */
export function extractYouTubeId(url: string | null | undefined): string | null {
  const embed = extractYouTubeEmbedUrl(url);
  if (!embed) {
    return null;
  }
  return embed.split("/embed/")[1] ?? null;
}

/**
 * Dựng địa chỉ ảnh xem trước của video YouTube.
 */
export function youTubeThumbnailUrl(url: string | null | undefined): string | null {
  const id = extractYouTubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}
