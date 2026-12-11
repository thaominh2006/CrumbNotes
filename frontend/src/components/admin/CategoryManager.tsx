"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/lib/admin-actions";
import type { Category } from "@/lib/types";

interface CategoryManagerProps {
  categories: Category[];
}

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Giao diện quản trị danh mục công thức: tạo mới, sửa trực tiếp và xóa có hộp thoại xác nhận.
 */
export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [isPending, startTransition] = useTransition();

  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  function validateCategoryInput(
    name: string,
    slug: string,
    description: string
  ): string | null {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return "Tên danh mục không được để trống";
    }
    if (trimmedName.length > 100) {
      return "Tên danh mục tối đa 100 ký tự";
    }
    const trimmedSlug = slug.trim();
    if (trimmedSlug.length > 120) {
      return "Slug danh mục tối đa 120 ký tự";
    }
    if (trimmedSlug && !SLUG_REGEX.test(trimmedSlug)) {
      return "Slug chỉ được gồm chữ thường không dấu, số và dấu gạch ngang";
    }
    if (description.trim().length > 500) {
      return "Mô tả danh mục tối đa 500 ký tự";
    }
    return null;
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const validationError = validateCategoryInput(
      newName,
      newSlug,
      newDescription
    );
    if (validationError) {
      setFeedback({ ok: false, message: validationError });
      return;
    }

    startTransition(async () => {
      const result = await createCategoryAction({
        name: newName.trim(),
        slug: newSlug.trim() || null,
        description: newDescription.trim() || null,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          message: result.message ?? "Không thể thêm danh mục",
        });
        return;
      }

      setNewName("");
      setNewSlug("");
      setNewDescription("");
      setFeedback({
        ok: true,
        message: result.message ?? "Đã thêm danh mục mới",
      });
      router.refresh();
    });
  }

  function startEdit(category: Category) {
    setFeedback(null);
    setEditingId(category.id);
    setEditName(category.name);
    setEditSlug(category.slug);
    setEditDescription(category.description ?? "");
  }

  function cancelEdit() {
    setEditingId(null);
  }

  function handleUpdate(categoryId: number) {
    setFeedback(null);
    const validationError = validateCategoryInput(
      editName,
      editSlug,
      editDescription
    );
    if (validationError) {
      setFeedback({ ok: false, message: validationError });
      return;
    }

    startTransition(async () => {
      const result = await updateCategoryAction(categoryId, {
        name: editName.trim(),
        slug: editSlug.trim() || null,
        description: editDescription.trim() || null,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          message: result.message ?? "Không thể cập nhật danh mục",
        });
        return;
      }

      setEditingId(null);
      setFeedback({
        ok: true,
        message: result.message ?? "Đã cập nhật danh mục",
      });
      router.refresh();
    });
  }

  function openDeleteDialog(category: Category) {
    setPendingDelete(category);
    dialogRef.current?.showModal();
  }

  function closeDeleteDialog() {
    dialogRef.current?.close();
    setPendingDelete(null);
  }

  function confirmDelete() {
    if (!pendingDelete) {
      return;
    }
    const target = pendingDelete;
    closeDeleteDialog();
    setFeedback(null);

    startTransition(async () => {
      const result = await deleteCategoryAction(target.id);
      if (!result.ok) {
        setFeedback({
          ok: false,
          message: result.message ?? "Không thể xóa danh mục",
        });
        return;
      }
      setFeedback({
        ok: true,
        message: result.message ?? "Đã xóa danh mục",
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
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

      <form
        onSubmit={handleCreate}
        noValidate
        className="space-y-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="text-xl font-bold text-[#2a1e17]">Thêm danh mục mới</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="new-category-name"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Tên danh mục *
            </label>
            <input
              id="new-category-name"
              type="text"
              maxLength={100}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>

          <div>
            <label
              htmlFor="new-category-slug"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Slug (tùy chọn)
            </label>
            <input
              id="new-category-slug"
              type="text"
              maxLength={120}
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="Để trống để tự động tạo"
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="new-category-desc"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Mô tả (tùy chọn)
            </label>
            <input
              id="new-category-desc"
              type="text"
              maxLength={500}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#8b3e13] px-6 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#6f300d] disabled:opacity-50"
        >
          {isPending ? "Đang thêm..." : "Thêm danh mục"}
        </button>
      </form>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#2a1e17]">
          Danh sách danh mục ({categories.length})
        </h2>

        {categories.length === 0 ? (
          <p className="rounded-2xl border border-[#e4d4c2] bg-white p-6 text-base text-[#5c4638]">
            Chưa có danh mục nào.
          </p>
        ) : (
          <div className="space-y-3">
            {categories.map((category) => (
              <div
                key={category.id}
                className="rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm"
              >
                {editingId === category.id ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`edit-cat-name-${category.id}`}
                          className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                        >
                          Tên danh mục *
                        </label>
                        <input
                          id={`edit-cat-name-${category.id}`}
                          type="text"
                          maxLength={100}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3 py-2 text-base text-[#2a1e17]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-cat-slug-${category.id}`}
                          className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                        >
                          Slug
                        </label>
                        <input
                          id={`edit-cat-slug-${category.id}`}
                          type="text"
                          maxLength={120}
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3 py-2 text-base text-[#2a1e17]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`edit-cat-desc-${category.id}`}
                          className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                        >
                          Mô tả
                        </label>
                        <input
                          id={`edit-cat-desc-${category.id}`}
                          type="text"
                          maxLength={500}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3 py-2 text-base text-[#2a1e17]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleUpdate(category.id)}
                        className="inline-flex min-h-[44px] items-center rounded-xl bg-[#8b3e13] px-5 py-2 text-base font-semibold text-white hover:bg-[#6f300d] disabled:opacity-50"
                      >
                        Lưu
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-5 py-2 text-base font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-[#2a1e17]">
                        {category.name}
                      </h3>
                      <p className="text-sm text-[#5c4638]">
                        Slug: {category.slug}
                      </p>
                      {category.description ? (
                        <p className="mt-1 text-base text-[#5c4638]">
                          {category.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-4 py-2 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => openDeleteDialog(category)}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-[#c97a6d] bg-[#fff5f2] px-4 py-2 text-sm font-semibold text-[#7a1e12] hover:bg-[#fde4dc] disabled:opacity-50"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <dialog
        ref={dialogRef}
        onCancel={closeDeleteDialog}
        aria-labelledby="category-delete-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#e4d4c2] bg-white p-6 text-[#2a1e17] shadow-xl backdrop:bg-black/50"
      >
        {pendingDelete ? (
          <div className="space-y-4">
            <h2 id="category-delete-title" className="text-xl font-bold">
              Xác nhận xóa danh mục
            </h2>
            <p className="text-base text-[#5c4638]">
              Bạn có chắc muốn xóa danh mục &quot;{pendingDelete.name}&quot;
              không? Nếu vẫn còn công thức sử dụng danh mục này, hệ thống sẽ từ
              chối xóa.
            </p>
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeDeleteDialog}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-5 py-2 text-base font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#9e2414] px-5 py-2 text-base font-semibold text-white hover:bg-[#7a1b0e]"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
