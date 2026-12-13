export type FontSizePreference = "normal" | "large" | "xlarge";

export type ThemePreference = "light" | "dark" | "system";

export const FONT_SIZE_STORAGE_KEY = "cn_font_size";
export const THEME_STORAGE_KEY = "cn_theme";

export const FONT_SIZE_OPTIONS: {
  value: FontSizePreference;
  label: string;
  description: string;
}[] = [
  { value: "normal", label: "Chuẩn", description: "18px" },
  { value: "large", label: "Lớn", description: "20px" },
  { value: "xlarge", label: "Rất lớn", description: "22px" },
];

export const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
}[] = [
  { value: "light", label: "Sáng" },
  { value: "dark", label: "Tối" },
  { value: "system", label: "Theo hệ thống" },
];

/**
 * Đoạn script nội tuyến chạy trước khi vẽ giao diện để tránh nhấp nháy sai giao diện hoặc cỡ chữ.
 */
export const PREFERENCES_INIT_SCRIPT = `(function(){try{var fs=localStorage.getItem("${FONT_SIZE_STORAGE_KEY}");if(fs==="normal"||fs==="large"||fs==="xlarge"){document.documentElement.dataset.fontSize=fs;}else{document.documentElement.dataset.fontSize="normal";}var th=localStorage.getItem("${THEME_STORAGE_KEY}");if(th==="light"||th==="dark"||th==="system"){document.documentElement.dataset.theme=th;}else{document.documentElement.dataset.theme="system";}}catch(e){document.documentElement.dataset.fontSize="normal";document.documentElement.dataset.theme="system";}})();`;
