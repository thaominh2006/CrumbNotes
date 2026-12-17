export type RecipeOrigin = "VIET_NAM" | "QUOC_TE";

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export type RecipeStatus = "DRAFT" | "PUBLISHED";

export type IngredientUnit =
  | "G"
  | "ML"
  | "PIECE"
  | "TBSP"
  | "TSP"
  | "CUP"
  | "PINCH";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface RecipeSummary {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  videoUrl: string | null;
  origin: RecipeOrigin;
  difficulty: Difficulty;
  prepMinutes: number;
  bakeMinutes: number;
  totalMinutes: number;
  needsOven: boolean;
  categoryNames: string[];
}

export interface RecipeIngredientLine {
  ingredientName: string;
  amount: number;
  unit: IngredientUnit;
  note: string | null;
  groupName: string | null;
}

export interface RecipeStepLine {
  stepOrder: number;
  content: string;
  imageUrl: string | null;
  videoStartSecond: number | null;
  timerSeconds: number | null;
}

export interface RecipeDetail {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  videoUrl: string | null;
  origin: RecipeOrigin;
  difficulty: Difficulty;
  prepMinutes: number;
  bakeMinutes: number;
  totalMinutes: number;
  baseServings: number;
  needsOven: boolean;
  categories: Category[];
  tagNames: string[];
  ingredients: RecipeIngredientLine[];
  steps: RecipeStepLine[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  timestamp: string;
  path: string;
}

export interface RecipeSearchQuery {
  keyword?: string;
  category?: string;
  origin?: string;
  difficulty?: string;
  maxMinutes?: string;
  needsOven?: string;
  hasVideo?: string;
  slugs?: string[];
  page?: string;
  size?: string;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; isNotFound?: boolean };
