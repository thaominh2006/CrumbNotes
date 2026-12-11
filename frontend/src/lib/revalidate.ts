import { revalidatePath } from "next/cache";

/**
 * Làm mới cache Next.js cho các trang công khai sau khi dữ liệu quản trị thay đổi.
 */
export function revalidatePublicSite(recipeSlug?: string): void {
  revalidatePath("/");
  revalidatePath("/cong-thuc");
  revalidatePath("/cong-thuc/[slug]", "page");
  if (recipeSlug) {
    revalidatePath(`/cong-thuc/${recipeSlug}`);
  }
}
