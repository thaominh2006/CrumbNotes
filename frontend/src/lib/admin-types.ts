import type {
  Difficulty,
  IngredientUnit,
  RecipeOrigin,
  RecipeStatus,
} from "./types";

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
}

export interface AdminRecipeSummary {
  id: number;
  title: string;
  slug: string;
  status: RecipeStatus;
  origin: RecipeOrigin;
  difficulty: Difficulty;
  totalMinutes: number;
  thumbnailUrl: string | null;
  updatedAt: string;
}

export interface AdminRecipeIngredientLine {
  id: number;
  ingredientName: string;
  amount: number;
  unit: IngredientUnit;
  note: string | null;
  groupName: string | null;
  sortOrder: number;
}

export interface AdminRecipeStepLine {
  id: number;
  stepOrder: number;
  content: string;
  imageUrl: string | null;
  videoStartSecond: number | null;
  timerSeconds: number | null;
}

export interface AdminRecipeDetail {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  origin: RecipeOrigin;
  difficulty: Difficulty;
  prepMinutes: number;
  bakeMinutes: number;
  totalMinutes: number;
  baseServings: number;
  needsOven: boolean;
  thumbnailUrl: string | null;
  videoUrl: string | null;
  status: RecipeStatus;
  createdAt: string;
  updatedAt: string;
  categoryIds: number[];
  tagNames: string[];
  ingredients: AdminRecipeIngredientLine[];
  steps: AdminRecipeStepLine[];
}

export interface AdminRecipeSearchQuery {
  keyword?: string;
  status?: string;
  page?: string;
  size?: string;
}

export interface RecipeIngredientPayload {
  ingredientName: string;
  amount: number;
  unit: IngredientUnit;
  note: string | null;
  groupName: string | null;
}

export interface RecipeStepPayload {
  content: string;
  imageUrl: string | null;
  videoStartSecond: number | null;
  timerSeconds: number | null;
}

export interface RecipeUpsertPayload {
  title: string;
  slug: string | null;
  description: string | null;
  origin: RecipeOrigin;
  difficulty: Difficulty;
  prepMinutes: number;
  bakeMinutes: number;
  baseServings: number;
  needsOven: boolean;
  thumbnailUrl: string | null;
  videoUrl: string | null;
  status: RecipeStatus;
  categoryIds: number[];
  tagNames: string[];
  ingredients: RecipeIngredientPayload[];
  steps: RecipeStepPayload[];
}

export interface CategoryUpsertPayload {
  name: string;
  slug: string | null;
  description: string | null;
}

export interface ImageUploadResponse {
  url: string;
}

export interface AdminActionResult<T = void> {
  ok: boolean;
  message?: string;
  data?: T;
}
