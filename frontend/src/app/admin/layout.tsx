import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { hasAdminSession } from "@/lib/session";

export const metadata: Metadata = {
  title: {
    default: "Quản trị | Crumb Notes",
    template: "%s | Quản trị Crumb Notes",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

/**
 * Bố cục riêng cho toàn bộ khu vực quản trị, tách khỏi đầu trang và chân trang công khai.
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const isAuthenticated = await hasAdminSession();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#fdf8f2]">
      <AdminHeader isAuthenticated={isAuthenticated} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </div>
  );
}
