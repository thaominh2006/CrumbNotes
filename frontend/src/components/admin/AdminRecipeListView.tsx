"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  deleteRecipeAction,
  duplicateRecipeAction,
  updateRecipeStatusAction,
} from "@/lib/admin-actions";
import type { AdminRecipeSummary } from "@/lib/admin-types";
import {
  DIFFICULTY_LABELS,
  ORIGIN_LABELS,
  STATUS_LABELS,
  formatDateTimeVi,
  formatMinutesLabel,
} from "@/lib/labels";

interface AdminRecipeListViewProps {
  recipes: AdminRecipeSummary[];
}

type PendingConfirmation =
  | { type: "unpublish"; recipe: AdminRecipeSummary }
  | { type: "delete"; recipe: AdminRecipeSummary }
  | null;

/**
 * Hiển thị danh sách công thức quản trị dạng bảng trên màn hình lớn và thẻ trên điện thoại.
 */
export function AdminRecipeListView({ recipes }: AdminRecipeListViewProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [confirmation, setConfirmation] = useState<PendingConfirmation>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function openConfirmDialog(nextConfirmation: PendingConfirmation) {
    setConfirmation(nextConfirmation);
    dialogRef.current?.showModal();
  }

  function closeConfirmDialog() {
    dialogRef.current?.close();
    setConfirmation(null);
  }

  function handlePublish(recipe: AdminRecipeSummary) {
    setFeedback(null);
    startTransition(async () => {
      const result = await updateRecipeStatusAction(recipe.id, "PUBLISHED");
      if (!result.ok) {
        setFeedback({
          ok: false,
          message: result.message ?? "Không thể đăng công thức",
        });
        return;
      }
      setFeedback({
        ok: true,
        message: result.message ?? "Đã đăng công thức",
      });
      router.refresh();
    });
  }

  function handleDuplicate(recipe: AdminRecipeSummary) {
    setFeedback(null);
    startTransition(async () => {
      const result = await duplicateRecipeAction(recipe.id);
      if (result && !result.ok) {
        setFeedback({
          ok: false,
          message: result.message ?? "Không thể nhân bản công thức",
        });
      }
    });
  }

  function handleConfirmAction() {
    if (!confirmation) {
      return;
    }

    const current = confirmation;
    closeConfirmDialog();
    setFeedback(null);

    startTransition(async () => {
      const result =
        current.type === "unpublish"
          ? await updateRecipeStatusAction(current.recipe.id, "DRAFT")
          : await deleteRecipeAction(current.recipe.id);

      if (!result.ok) {
        setFeedback({
          ok: false,
          message: result.message ?? "Không thể thực hiện thao tác",
        });
        return;
      }

      setFeedback({
        ok: true,
        message: result.message ?? "Thao tác thành công",
      });
      router.refresh();
    });
  }

  if (recipes.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e4d4c2] bg-white p-8 text-center shadow-sm">
        <p className="text-xl font-bold text-[#2a1e17]">
          Chưa có công thức nào khớp điều kiện lọc
        </p>
        <p className="mt-2 text-base text-[#5c4638]">
          Bạn có thể thêm công thức mới hoặc xóa bộ lọc để xem toàn bộ danh sách.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <div
          role={feedback.ok ? "status" : "alert"}
          className={
            feedback.ok
              ? "rounded-xl border border-[#9fc49e] bg-[#f2faf2] p-4 text-base font-medium text-[#1e4d1c]"
              : "rounded-xl border border-[#d69e8e] bg-[#fff5f2] p-4 text-base font-medium text-[#5f1d10]"
          }
        >
          {feedback.message}
        </div>
      ) : null}

      <div className="hidden overflow-x-auto rounded-2xl border border-[#e4d4c2] bg-white shadow-sm md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#e4d4c2] bg-[#f5ebe0] text-sm font-bold text-[#2a1e17]">
              <th scope="col" className="px-4 py-3.5">
                Tiêu đề
              </th>
              <th scope="col" className="px-4 py-3.5">
                Trạng thái
              </th>
              <th scope="col" className="px-4 py-3.5">
                Xuất xứ
              </th>
              <th scope="col" className="px-4 py-3.5">
                Độ khó
              </th>
              <th scope="col" className="px-4 py-3.5">
                Tổng thời gian
              </th>
              <th scope="col" className="px-4 py-3.5">
                Cập nhật lần cuối
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0e3d4] text-base text-[#2a1e17]">
            {recipes.map((recipe) => (
              <tr key={recipe.id} className="hover:bg-[#fdf8f2]">
                <td className="px-4 py-3.5 font-semibold">
                  <div>{recipe.title}</div>
                  <div className="text-sm font-normal text-[#5c4638]">
                    /{recipe.slug}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={
                      recipe.status === "PUBLISHED"
                        ? "inline-flex rounded-full bg-[#e3f3e2] px-3 py-1 text-sm font-semibold text-[#1e4d1c]"
                        : "inline-flex rounded-full bg-[#f5ebe0] px-3 py-1 text-sm font-semibold text-[#6f300d]"
                    }
                  >
                    {STATUS_LABELS[recipe.status]}
                  </span>
                </td>
                <td className="px-4 py-3.5">{ORIGIN_LABELS[recipe.origin]}</td>
                <td className="px-4 py-3.5">
                  {DIFFICULTY_LABELS[recipe.difficulty]}
                </td>
                <td className="px-4 py-3.5">
                  {formatMinutesLabel(recipe.totalMinutes)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-sm text-[#5c4638]">
                  {formatDateTimeVi(recipe.updatedAt)}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap justify-end gap-2">
                    <Link
                      href={`/admin/recipes/${recipe.id}/edit`}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-3.5 py-2 text-sm font-semibold text-[#2a1e17] transition-colors hover:bg-[#f5ebe0]"
                    >
                      Sửa
                    </Link>

                    <Link
                      href={`/admin/recipes/${recipe.id}/preview`}
                      target="_blank"
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-3.5 py-2 text-sm font-semibold text-[#2a1e17] transition-colors hover:bg-[#f5ebe0]"
                    >
                      Xem trước
                    </Link>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDuplicate(recipe)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-3.5 py-2 text-sm font-semibold text-[#2a1e17] transition-colors hover:bg-[#f5ebe0] disabled:opacity-50"
                    >
                      Nhân bản
                    </button>

                    {recipe.status === "DRAFT" ? (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handlePublish(recipe)}
                        className="inline-flex min-h-[44px] items-center rounded-lg bg-[#8b3e13] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6f300d] disabled:opacity-50"
                      >
                        Đăng
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          openConfirmDialog({ type: "unpublish", recipe })
                        }
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-[#8b3e13] bg-[#fdf8f2] px-3.5 py-2 text-sm font-semibold text-[#8b3e13] transition-colors hover:bg-[#f5ebe0] disabled:opacity-50"
                      >
                        Gỡ
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        openConfirmDialog({ type: "delete", recipe })
                      }
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#c97a6d] bg-[#fff5f2] px-3.5 py-2 text-sm font-semibold text-[#7a1e12] transition-colors hover:bg-[#fde4dc] disabled:opacity-50"
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-4 md:hidden">
        {recipes.map((recipe) => (
          <article
            key={recipe.id}
            className="space-y-3 rounded-2xl border border-[#e4d4c2] bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#2a1e17]">
                  {recipe.title}
                </h2>
                <p className="text-sm text-[#5c4638]">/{recipe.slug}</p>
              </div>
              <span
                className={
                  recipe.status === "PUBLISHED"
                    ? "inline-flex rounded-full bg-[#e3f3e2] px-3 py-1 text-sm font-semibold text-[#1e4d1c]"
                    : "inline-flex rounded-full bg-[#f5ebe0] px-3 py-1 text-sm font-semibold text-[#6f300d]"
                }
              >
                {STATUS_LABELS[recipe.status]}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-2 text-sm text-[#5c4638]">
              <div>
                <dt className="font-semibold text-[#2a1e17]">Xuất xứ</dt>
                <dd>{ORIGIN_LABELS[recipe.origin]}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#2a1e17]">Độ khó</dt>
                <dd>{DIFFICULTY_LABELS[recipe.difficulty]}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#2a1e17]">Tổng thời gian</dt>
                <dd>{formatMinutesLabel(recipe.totalMinutes)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#2a1e17]">Cập nhật</dt>
                <dd>{formatDateTimeVi(recipe.updatedAt)}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href={`/admin/recipes/${recipe.id}/edit`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#cfb89e] bg-white px-3.5 py-2 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
              >
                Sửa
              </Link>

              <Link
                href={`/admin/recipes/${recipe.id}/preview`}
                target="_blank"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#cfb89e] bg-white px-3.5 py-2 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
              >
                Xem trước
              </Link>

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDuplicate(recipe)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#cfb89e] bg-white px-3.5 py-2 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0] disabled:opacity-50"
              >
                Nhân bản
              </button>

              {recipe.status === "DRAFT" ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handlePublish(recipe)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#8b3e13] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#6f300d] disabled:opacity-50"
                >
                  Đăng
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    openConfirmDialog({ type: "unpublish", recipe })
                  }
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#8b3e13] bg-[#fdf8f2] px-3.5 py-2 text-sm font-semibold text-[#8b3e13] hover:bg-[#f5ebe0] disabled:opacity-50"
                >
                  Gỡ
                </button>
              )}

              <button
                type="button"
                disabled={isPending}
                onClick={() => openConfirmDialog({ type: "delete", recipe })}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#c97a6d] bg-[#fff5f2] px-3.5 py-2 text-sm font-semibold text-[#7a1e12] hover:bg-[#fde4dc] disabled:opacity-50"
              >
                Xóa
              </button>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        onCancel={closeConfirmDialog}
        aria-labelledby="confirm-dialog-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#e4d4c2] bg-white p-6 text-[#2a1e17] shadow-xl backdrop:bg-black/50"
      >
        {confirmation ? (
          <div className="space-y-4">
            <h2 id="confirm-dialog-title" className="text-xl font-bold">
              {confirmation.type === "unpublish"
                ? "Xác nhận gỡ công thức"
                : "Xác nhận xóa công thức"}
            </h2>
            <p className="text-base text-[#5c4638]">
              {confirmation.type === "unpublish"
                ? `Bạn có chắc muốn gỡ công thức "${confirmation.recipe.title}" về trạng thái bản nháp không?`
                : `Bạn có chắc muốn xóa vĩnh viễn công thức "${confirmation.recipe.title}" không? Thao tác này không thể hoàn tác.`}
            </p>
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeConfirmDialog}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-5 py-2 text-base font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={
                  confirmation.type === "delete"
                    ? "inline-flex min-h-[44px] items-center rounded-xl bg-[#9e2414] px-5 py-2 text-base font-semibold text-white hover:bg-[#7a1b0e]"
                    : "inline-flex min-h-[44px] items-center rounded-xl bg-[#8b3e13] px-5 py-2 text-base font-semibold text-white hover:bg-[#6f300d]"
                }
              >
                {confirmation.type === "unpublish"
                  ? "Xác nhận gỡ"
                  : "Xác nhận xóa"}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
