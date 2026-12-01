export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  parentId: number | null;
  createdAt: string;
  updatedAt: string;
  children: Category[];
}

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
}
