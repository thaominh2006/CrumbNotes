export interface NavItem {
  href: string;
  label: string;
  description?: string;
}

/**
 * Các mục điều hướng chính của trang công khai, dùng chung cho đầu trang, chân trang và sitemap.
 */
export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Trang chủ" },
  { href: "/cong-thuc", label: "Công thức" },
  { href: "/nguyen-lieu", label: "Nguyên liệu" },
  { href: "/video", label: "Video" },
  { href: "/meo-lam-banh", label: "Mẹo làm bánh" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
];

export const FOOTER_EXPLORE: NavItem[] = [
  { href: "/cong-thuc", label: "Tất cả công thức" },
  { href: "/cong-thuc?needsOven=false", label: "Bánh không cần lò nướng" },
  { href: "/cong-thuc?difficulty=EASY", label: "Dành cho người mới" },
  { href: "/video", label: "Video hướng dẫn" },
];

export const FOOTER_LEARN: NavItem[] = [
  { href: "/nguyen-lieu", label: "Bách khoa nguyên liệu" },
  { href: "/meo-lam-banh", label: "Mẹo làm bánh" },
  { href: "/yeu-thich", label: "Công thức yêu thích" },
  { href: "/danh-sach-di-cho", label: "Danh sách đi chợ" },
];

export const FOOTER_ABOUT: NavItem[] = [
  { href: "/gioi-thieu", label: "Giới thiệu" },
  { href: "/lien-he", label: "Liên hệ" },
];
