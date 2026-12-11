"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

interface PublicShellProps {
  children: ReactNode;
}

/**
 * Bọc đầu trang và chân trang công khai, ẩn đi khi người dùng đang ở khu vực quản trị /admin.
 */
export function PublicShell({ children }: PublicShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
