import { cookies } from "next/headers";

// Chỉ sử dụng mô-đun này từ Server Component, Server Action, Route Handler và Proxy.
export const ADMIN_COOKIE_NAME = "cn_admin_token";

/**
 * Đọc JWT của quản trị viên từ cookie HttpOnly trên máy chủ.
 */
export async function getAdminToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value?.trim();
  return token && token.length > 0 ? token : null;
}

/**
 * Kiểm tra xem phiên đăng nhập quản trị hiện có cookie token hay không.
 */
export async function hasAdminSession(): Promise<boolean> {
  const token = await getAdminToken();
  return token !== null;
}

/**
 * Lưu JWT vào cookie HttpOnly với đầy đủ thuộc tính bảo mật.
 */
export async function setAdminToken(
  token: string,
  expiresInSeconds: number
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: expiresInSeconds,
  });
}

/**
 * Xóa cookie phiên đăng nhập quản trị viên.
 */
export async function clearAdminToken(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
