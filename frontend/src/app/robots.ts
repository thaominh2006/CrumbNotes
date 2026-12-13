import type { MetadataRoute } from "next";
import { buildAbsoluteUrl } from "@/lib/site";

/**
 * Tạo tệp robots.txt cho phép thu thập các trang công khai và chặn khu vực quản trị.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/api"],
    },
    sitemap: buildAbsoluteUrl("/sitemap.xml"),
  };
}
