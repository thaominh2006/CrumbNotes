import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { hasAdminSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng nhập",
};

/**
 * Trang đăng nhập khu vực quản trị Crumb Notes.
 */
export default async function AdminLoginPage() {
  if (await hasAdminSession()) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-[#2a1e17]">
          Đăng nhập quản trị
        </h1>
        <p className="mt-2 text-base text-[#5c4638]">
          Quản lý công thức làm bánh và danh mục của Crumb Notes
        </p>
      </div>
      <LoginForm />
    </div>
  );
}
