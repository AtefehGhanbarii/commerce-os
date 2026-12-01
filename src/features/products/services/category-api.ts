import { apiRequest } from "@/src/lib/api/client";

import type { CategoriesResponse } from "../types/category.types";

export function getCategories(): Promise<CategoriesResponse> {
  return apiRequest<CategoriesResponse>("/categories");
}
