import type {
  ApiErrorResponse,
  ApiResult,
  Category,
  PageResponse,
  RecipeDetail,
  RecipeSearchQuery,
  RecipeSummary,
} from "./types";

const DEFAULT_API_BASE_URL = "http://localhost:8080";
const CONNECTION_ERROR_MESSAGE =
  "Không thể kết nối tới máy chủ dữ liệu. Vui lòng thử lại sau ít phút.";
const GENERIC_ERROR_MESSAGE =
  "Đã có sự cố khi tải dữ liệu công thức. Vui lòng thử lại sau.";

/**
 * Lấy địa chỉ gốc của API backend từ biến môi trường.
 */
function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_API_BASE_URL;
  return base.replace(/\/+$/, "");
}

async function fetchFromApi<T>(
  path: string,
  init: RequestInit
): Promise<ApiResult<T>> {
  const url = `${getApiBaseUrl()}${path}`;

  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init.headers,
      },
    });

    if (!response.ok) {
      let message = GENERIC_ERROR_MESSAGE;
      try {
        const errorBody = (await response.json()) as Partial<ApiErrorResponse>;
        if (errorBody?.message && errorBody.message.trim().length > 0) {
          message = errorBody.message;
        }
      } catch {
        // Bỏ qua nếu phản hồi lỗi không phải JSON hợp lệ.
      }

      return {
        ok: false,
        status: response.status,
        message,
        isNotFound: response.status === 404,
      };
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
 * Lấy danh sách toàn bộ danh mục công thức (cache revalidate 60 giây).
 */
export async function getCategories(): Promise<ApiResult<Category[]>> {
  return fetchFromApi<Category[]>("/api/categories", {
    next: { revalidate: 60 },
  });
}

/**
 * Tìm kiếm và lọc danh sách công thức đã xuất bản (không cache).
 */
export async function getRecipes(
  query: RecipeSearchQuery = {}
): Promise<ApiResult<PageResponse<RecipeSummary>>> {
  const searchParams = new URLSearchParams();

  if (query.keyword?.trim()) {
    searchParams.set("keyword", query.keyword.trim());
  }
  if (query.category?.trim()) {
    searchParams.set("category", query.category.trim());
  }
  if (query.origin?.trim()) {
    searchParams.set("origin", query.origin.trim());
  }
  if (query.difficulty?.trim()) {
    searchParams.set("difficulty", query.difficulty.trim());
  }
  if (query.maxMinutes?.trim()) {
    searchParams.set("maxMinutes", query.maxMinutes.trim());
  }
  if (query.needsOven?.trim()) {
    searchParams.set("needsOven", query.needsOven.trim());
  }
  if (query.hasVideo?.trim()) {
    searchParams.set("hasVideo", query.hasVideo.trim());
  }
  if (query.slugs && query.slugs.length > 0) {
    searchParams.set("slugs", query.slugs.slice(0, 50).join(","));
  }
  if (query.page?.trim()) {
    searchParams.set("page", query.page.trim());
  }
  if (query.size?.trim()) {
    searchParams.set("size", query.size.trim());
  }

  const queryString = searchParams.toString();
  const path = queryString ? `/api/recipes?${queryString}` : "/api/recipes";

  return fetchFromApi<PageResponse<RecipeSummary>>(path, {
    cache: "no-store",
  });
}

/**
 * Lấy thông tin chi tiết của một công thức theo slug (cache revalidate 60 giây).
 */
export async function getRecipeBySlug(
  slug: string
): Promise<ApiResult<RecipeDetail>> {
  const encodedSlug = encodeURIComponent(slug);
  return fetchFromApi<RecipeDetail>(`/api/recipes/${encodedSlug}`, {
    next: { revalidate: 60 },
  });
}
