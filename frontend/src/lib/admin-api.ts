import type {
  AdminRecipeDetail,
  AdminRecipeSearchQuery,
  AdminRecipeSummary,
  CategoryUpsertPayload,
  ImageUploadResponse,
  LoginResponse,
  RecipeUpsertPayload,
} from "./admin-types";
import { getAdminToken } from "./session";
import type {
  ApiErrorResponse,
  ApiResult,
  Category,
  PageResponse,
  RecipeStatus,
} from "./types";

const DEFAULT_API_BASE_URL = "http://localhost:8080";
const CONNECTION_ERROR_MESSAGE =
  "Không thể kết nối tới máy chủ dữ liệu. Vui lòng thử lại sau ít phút.";
const GENERIC_ERROR_MESSAGE =
  "Đã có sự cố khi xử lý yêu cầu. Vui lòng thử lại sau.";
const UNAUTHORIZED_MESSAGE =
  "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn";

function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  const base =
    configured && configured.length > 0 ? configured : DEFAULT_API_BASE_URL;
  return base.replace(/\/+$/, "");
}

async function parseErrorMessage(response: Response): Promise<string> {
  if (response.status === 401) {
    return UNAUTHORIZED_MESSAGE;
  }

  try {
    const errorBody = (await response.json()) as Partial<ApiErrorResponse>;
    if (errorBody?.message && errorBody.message.trim().length > 0) {
      return errorBody.message;
    }
  } catch {
    // Bỏ qua nếu phản hồi lỗi không phải JSON hợp lệ.
  }

  return GENERIC_ERROR_MESSAGE;
}

async function fetchAdminJson<T>(
  path: string,
  init: RequestInit = {}
): Promise<ApiResult<T>> {
  const token = await getAdminToken();
  if (!token) {
    return {
      ok: false,
      status: 401,
      message: UNAUTHORIZED_MESSAGE,
    };
  }

  const url = `${getApiBaseUrl()}${path}`;
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(url, {
      ...init,
      headers,
      cache: "no-store",
    });

    if (!response.ok) {
      const message = await parseErrorMessage(response);
      return {
        ok: false,
        status: response.status,
        message,
        isNotFound: response.status === 404,
      };
    }

    if (response.status === 204) {
      return { ok: true, data: undefined as T };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      status: 503,
      message: CONNECTION_ERROR_MESSAGE,
    };
  }
}

/**
 * Gửi yêu cầu đăng nhập tới backend từ máy chủ Next.js.
 */
export async function loginAdmin(
  username: string,
  password: string
): Promise<ApiResult<LoginResponse>> {
  const url = `${getApiBaseUrl()}/api/auth/login`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });

    if (!response.ok) {
      let message = "Tên đăng nhập hoặc mật khẩu không đúng";
      if (response.status !== 401) {
        message = await parseErrorMessage(response);
      } else {
        try {
          const errorBody = (await response.json()) as Partial<ApiErrorResponse>;
          if (errorBody?.message && errorBody.message.trim().length > 0) {
            message = errorBody.message;
          }
        } catch {
          // Giữ nguyên thông điệp mặc định khi phản hồi 401 không có JSON.
        }
      }

      return {
        ok: false,
        status: response.status,
        message,
      };
    }

    const data = (await response.json()) as LoginResponse;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      status: 503,
      message: CONNECTION_ERROR_MESSAGE,
    };
  }
}

/**
 * Lấy danh sách công thức quản trị có lọc theo từ khóa, trạng thái và phân trang.
 */
export async function getAdminRecipes(
  query: AdminRecipeSearchQuery = {}
): Promise<ApiResult<PageResponse<AdminRecipeSummary>>> {
  const searchParams = new URLSearchParams();

  if (query.keyword?.trim()) {
    searchParams.set("keyword", query.keyword.trim());
  }
  if (query.status?.trim()) {
    searchParams.set("status", query.status.trim());
  }
  if (query.page?.trim()) {
    searchParams.set("page", query.page.trim());
  }
  if (query.size?.trim()) {
    searchParams.set("size", query.size.trim());
  }

  const queryString = searchParams.toString();
  const path = queryString
    ? `/api/admin/recipes?${queryString}`
    : "/api/admin/recipes";

  return fetchAdminJson<PageResponse<AdminRecipeSummary>>(path);
}

/**
 * Lấy chi tiết đầy đủ một công thức theo id để chỉnh sửa.
 */
export async function getAdminRecipeById(
  id: string | number
): Promise<ApiResult<AdminRecipeDetail>> {
  return fetchAdminJson<AdminRecipeDetail>(`/api/admin/recipes/${id}`);
}

/**
 * Tạo mới một công thức làm bánh.
 */
export async function createAdminRecipe(
  payload: RecipeUpsertPayload
): Promise<ApiResult<AdminRecipeDetail>> {
  return fetchAdminJson<AdminRecipeDetail>("/api/admin/recipes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Cập nhật toàn bộ thông tin một công thức theo id.
 */
export async function updateAdminRecipe(
  id: number,
  payload: RecipeUpsertPayload
): Promise<ApiResult<AdminRecipeDetail>> {
  return fetchAdminJson<AdminRecipeDetail>(`/api/admin/recipes/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/**
 * Xóa vĩnh viễn một công thức theo id.
 */
export async function deleteAdminRecipe(id: number): Promise<ApiResult<void>> {
  return fetchAdminJson<void>(`/api/admin/recipes/${id}`, {
    method: "DELETE",
  });
}

/**
 * Thay đổi trạng thái xuất bản của công thức.
 */
export async function updateAdminRecipeStatus(
  id: number,
  status: RecipeStatus
): Promise<ApiResult<AdminRecipeDetail>> {
  return fetchAdminJson<AdminRecipeDetail>(`/api/admin/recipes/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

/**
 * Lấy danh sách toàn bộ danh mục trong màn hình quản trị.
 */
export async function getAdminCategories(): Promise<ApiResult<Category[]>> {
  return fetchAdminJson<Category[]>("/api/admin/categories");
}

/**
 * Tạo mới danh mục công thức.
 */
export async function createAdminCategory(
  payload: CategoryUpsertPayload
): Promise<ApiResult<Category>> {
  return fetchAdminJson<Category>("/api/admin/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Cập nhật danh mục công thức theo id.
 */
export async function updateAdminCategory(
  id: number,
  payload: CategoryUpsertPayload
): Promise<ApiResult<Category>> {
  return fetchAdminJson<Category>(`/api/admin/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/**
 * Xóa danh mục công thức theo id.
 */
export async function deleteAdminCategory(
  id: number
): Promise<ApiResult<void>> {
  return fetchAdminJson<void>(`/api/admin/categories/${id}`, {
    method: "DELETE",
  });
}

/**
 * Lấy danh sách toàn bộ tên thẻ gợi ý.
 */
export async function getAdminTags(): Promise<ApiResult<string[]>> {
  return fetchAdminJson<string[]>("/api/admin/tags");
}

/**
 * Tìm kiếm tối đa 20 tên nguyên liệu gợi ý theo từ khóa.
 */
export async function getAdminIngredients(
  keyword?: string
): Promise<ApiResult<string[]>> {
  const trimmed = keyword?.trim();
  const path = trimmed
    ? `/api/admin/ingredients?keyword=${encodeURIComponent(trimmed)}`
    : "/api/admin/ingredients";
  return fetchAdminJson<string[]>(path);
}

/**
 * Chuyển tiếp tệp ảnh tải lên tới endpoint quản trị của backend.
 */
export async function uploadAdminImage(
  file: File
): Promise<ApiResult<ImageUploadResponse>> {
  const formData = new FormData();
  formData.append("file", file);

  return fetchAdminJson<ImageUploadResponse>("/api/admin/images", {
    method: "POST",
    body: formData,
  });
}
