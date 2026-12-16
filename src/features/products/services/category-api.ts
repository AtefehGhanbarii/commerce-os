import { apiRequest } from "@/src/lib/api/client";

import type { CategoriesResponse, Category } from "../types/category.types";

export interface CategoryInput {
  name: string;
  slug: string;
  description?: string;
  parentId?: number | null;
  sortOrder?: number;
  isActive?: boolean;
}

interface CategoryMutationResponse {
  success: boolean;
  message: string;
  data: Category;
}

interface DeleteCategoryResponse {
  success: boolean;
  message: string;
}

export function getCategories(
  includeInactive = false,
): Promise<CategoriesResponse> {
  const query = includeInactive ? "?includeInactive=true" : "";
  return apiRequest<CategoriesResponse>(`/categories${query}`);
}

export function createCategory(
  data: CategoryInput,
): Promise<CategoryMutationResponse> {
  return apiRequest<CategoryMutationResponse>("/categories", {
    method: "POST",
    body: data,
  });
}

export function updateCategory(
  id: number,
  data: Partial<CategoryInput>,
): Promise<CategoryMutationResponse> {
  return apiRequest<CategoryMutationResponse>(`/categories/${id}`, {
    method: "PUT",
    body: data,
  });
}

export function deleteCategory(id: number): Promise<DeleteCategoryResponse> {
  return apiRequest<DeleteCategoryResponse>(`/categories/${id}`, {
    method: "DELETE",
  });
}
