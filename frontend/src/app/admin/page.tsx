import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ErrorBox } from "@/components/ErrorBox";
import { AdminRecipeListView } from "@/components/admin/AdminRecipeListView";
import { getAdminRecipes } from "@/lib/admin-api";
import type { AdminRecipeSearchQuery } from "@/lib/admin-types";
import { getAdminToken } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý công thức",
};

interface AdminRecipesPageProps {
  searchParams: Promise<AdminRecipeSearchQuery & { success?: string }>;
}

const SUCCESS_MESSAGES: Record<string, string> = {
  created: "Đã tạo công thức mới thành công.",
  updated: "Đã cập nhật công thức thành công.",
};

function buildAdminPageHref(
  query: AdminRecipeSearchQuery,
  targetPage: number
): string {
  const params = new URLSearchParams();
  if (query.keyword?.trim()) {
    params.set("keyword", query.keyword.trim());
  }
  if (query.status?.trim()) {
    params.set("status", query.status.trim());
  }
  if (query.size?.trim()) {
    params.set("size", query.size.trim());
  }
  params.set("page", String(targetPage));
  return `/admin?${params.toString()}`;
}

/**
 * Trang quản trị danh sách công thức hỗ trợ lọc, phân trang và thao tác nhanh.
 */
export default async function AdminRecipesPage({
  searchParams,
}: AdminRecipesPageProps) {
  const token = await getAdminToken();
  if (!token) {
    redirect("/admin/login");
  }

  const resolvedParams = await searchParams;
  const query: AdminRecipeSearchQuery = {
    keyword: resolvedParams.keyword,
    status: resolvedParams.status,
    page: resolvedParams.page,
    size: resolvedParams.size,
  };

  const recipesResult = await getAdminRecipes(query);
  if (!recipesResult.ok && recipesResult.status === 401) {
    redirect("/admin/api/session-expired");
  }

  const successMessage = resolvedParams.success
    ? SUCCESS_MESSAGES[resolvedParams.success]
    : undefined;

  const filterKey = `${query.keyword ?? ""}|${query.status ?? ""}`;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#2a1e17] sm:text-3xl">
            Quản lý công thức
          </h1>
          <p className="mt-1 text-base text-[#5c4638]">
            Tạo mới, chỉnh sửa, đăng hoặc gỡ công thức làm bánh
          </p>
        </div>

        <Link
          href="/admin/recipes/new"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#8b3e13] px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#6f300d]"
        >
          Thêm công thức
        </Link>
      </div>

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-[#9fc49e] bg-[#f2faf2] p-4 text-base font-medium text-[#1e4d1c]"
        >
          {successMessage}
        </div>
      ) : null}

      <form
        key={filterKey}
        method="get"
        action="/admin"
        aria-label="Lọc danh sách công thức quản trị"
        className="rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="admin-filter-keyword"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Tìm theo tiêu đề
            </label>
            <input
              id="admin-filter-keyword"
              name="keyword"
              type="search"
              defaultValue={query.keyword ?? ""}
              placeholder="Nhập tên công thức..."
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-filter-status"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Trạng thái
            </label>
            <select
              id="admin-filter-status"
              name="status"
              defaultValue={query.status ?? ""}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="DRAFT">Bản nháp</option>
              <option value="PUBLISHED">Đã đăng</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[#8b3e13] px-5 py-2 text-base font-semibold text-white transition-colors hover:bg-[#6f300d]"
          >
            Lọc
          </button>
          <Link
            href="/admin"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-5 py-2 text-base font-medium text-[#2a1e17] transition-colors hover:bg-[#f5ebe0]"
          >
            Xóa bộ lọc
          </Link>
        </div>
      </form>

      {!recipesResult.ok ? (
        <ErrorBox
          title="Không thể tải danh sách công thức"
          message={recipesResult.message}
          actionHref="/admin"
          actionLabel="Thử tải lại"
        />
      ) : (
        <>
          <p className="text-base font-medium text-[#5c4638]">
            Tổng cộng{" "}
            <strong className="font-bold text-[#2a1e17]">
              {recipesResult.data.totalElements}
            </strong>{" "}
            công thức
          </p>

          <AdminRecipeListView recipes={recipesResult.data.content} />

          {recipesResult.data.totalPages > 1 ? (
            <nav
              aria-label="Phân trang danh sách công thức quản trị"
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              {recipesResult.data.page > 0 ? (
                <Link
                  href={buildAdminPageHref(query, recipesResult.data.page - 1)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-5 py-2 text-base font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
                >
                  Trang trước
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[#e4d4c2] bg-[#f5ebe0] px-5 py-2 text-base font-medium text-[#7a6150]"
                >
                  Trang trước
                </span>
              )}

              <span className="inline-flex min-h-[44px] items-center px-3 text-base font-medium text-[#2a1e17]">
                Trang {recipesResult.data.page + 1} /{" "}
                {recipesResult.data.totalPages}
              </span>

              {!recipesResult.data.last &&
              recipesResult.data.page + 1 < recipesResult.data.totalPages ? (
                <Link
                  href={buildAdminPageHref(query, recipesResult.data.page + 1)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-5 py-2 text-base font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
                >
                  Trang sau
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[#e4d4c2] bg-[#f5ebe0] px-5 py-2 text-base font-medium text-[#7a6150]"
                >
                  Trang sau
                </span>
              )}
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
