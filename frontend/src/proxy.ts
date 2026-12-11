import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/session";

/**
 * Lớp bảo vệ tuyến đường ở tầng Proxy (quy ước của Next.js 16) cho phân vùng /admin.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login" || pathname === "/admin/api/session-expired") {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value?.trim();
  if (!token) {
    if (pathname.startsWith("/admin/api/")) {
      return NextResponse.json(
        {
          status: 401,
          error: "Unauthorized",
          message: "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn",
        },
        { status: 401 }
      );
    }

    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
