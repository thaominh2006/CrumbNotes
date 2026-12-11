import { NextRequest, NextResponse } from "next/server";
import { uploadAdminImage } from "@/lib/admin-api";
import { ADMIN_COOKIE_NAME, getAdminToken } from "@/lib/session";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function isSameOrigin(request: NextRequest): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite === "cross-site") {
    return false;
  }

  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    return true;
  }

  const expectedHost =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!expectedHost) {
    return false;
  }

  try {
    const parsedOrigin = new URL(originHeader);
    return parsedOrigin.host.toLowerCase() === expectedHost.toLowerCase();
  } catch {
    return false;
  }
}

/**
 * Route Handler trung gian tiếp nhận ảnh từ trình duyệt và chuyển tiếp kèm JWT tới backend.
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { message: "Yêu cầu không hợp lệ do nguồn gốc không khớp" },
      { status: 403 }
    );
  }

  const token = await getAdminToken();
  if (!token) {
    return NextResponse.json(
      { message: "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn" },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { message: "Dữ liệu tải lên không hợp lệ" },
      { status: 400 }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return NextResponse.json(
      { message: "Tệp ảnh tải lên không được để trống" },
      { status: 400 }
    );
  }

  if (fileEntry.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { message: "Tệp ảnh vượt quá dung lượng cho phép (tối đa 5 MB)" },
      { status: 413 }
    );
  }

  if (!ALLOWED_MIME_TYPES.has(fileEntry.type)) {
    return NextResponse.json(
      { message: "Chỉ hỗ trợ tệp ảnh định dạng JPEG, PNG hoặc WebP" },
      { status: 400 }
    );
  }

  const result = await uploadAdminImage(fileEntry);
  if (!result.ok) {
    const response = NextResponse.json(
      { message: result.message },
      { status: result.status }
    );
    if (result.status === 401) {
      response.cookies.set(ADMIN_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
    }
    return response;
  }

  return NextResponse.json({ url: result.data.url }, { status: 201 });
}
