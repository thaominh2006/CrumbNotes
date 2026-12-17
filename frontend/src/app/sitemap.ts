import type { MetadataRoute } from "next";
import { getCategories, getRecipes } from "@/lib/api";
import { INGREDIENT_GUIDES } from "@/content/ingredients";
import { TIP_ARTICLES } from "@/content/tips";
import { buildAbsoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const SITEMAP_PAGE_SIZE = 50;
const MAX_SITEMAP_PAGES = 200;

/**
 * Tạo sitemap.xml động cho trang chủ, trang danh sách, các trang danh mục và toàn bộ công thức đã xuất bản.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = [
    { url: buildAbsoluteUrl("/") },
    { url: buildAbsoluteUrl("/cong-thuc") },
    { url: buildAbsoluteUrl("/nguyen-lieu") },
    { url: buildAbsoluteUrl("/meo-lam-banh") },
    { url: buildAbsoluteUrl("/video") },
    { url: buildAbsoluteUrl("/gioi-thieu") },
    { url: buildAbsoluteUrl("/lien-he") },
    ...INGREDIENT_GUIDES.map((item) => ({
      url: buildAbsoluteUrl(`/nguyen-lieu/${item.slug}`),
    })),
    ...TIP_ARTICLES.map((item) => ({
      url: buildAbsoluteUrl(`/meo-lam-banh/${item.slug}`),
    })),
  ];

  try {
    const categoriesResult = await getCategories();
    if (!categoriesResult.ok) {
      return staticEntries;
    }

    const seenCategorySlugs = new Set<string>();
    const categoryEntries: MetadataRoute.Sitemap = [];
    for (const category of categoriesResult.data) {
      if (!category.slug || seenCategorySlugs.has(category.slug)) {
        continue;
      }
      seenCategorySlugs.add(category.slug);
      categoryEntries.push({
        url: buildAbsoluteUrl(
          `/cong-thuc?category=${encodeURIComponent(category.slug)}`
        ),
      });
    }

    const seenRecipeSlugs = new Set<string>();
    const recipeEntries: MetadataRoute.Sitemap = [];

    for (let page = 0; page < MAX_SITEMAP_PAGES; page += 1) {
      const recipesResult = await getRecipes({
        page: String(page),
        size: String(SITEMAP_PAGE_SIZE),
      });

      if (!recipesResult.ok) {
        return staticEntries;
      }

      for (const recipe of recipesResult.data.content) {
        if (!recipe.slug || seenRecipeSlugs.has(recipe.slug)) {
          continue;
        }
        seenRecipeSlugs.add(recipe.slug);
        recipeEntries.push({
          url: buildAbsoluteUrl(
            `/cong-thuc/${encodeURIComponent(recipe.slug)}`
          ),
        });
      }

      if (recipesResult.data.last) {
        break;
      }
    }

    return [...staticEntries, ...categoryEntries, ...recipeEntries];
  } catch {
    return staticEntries;
  }
}
