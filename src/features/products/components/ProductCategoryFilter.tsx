"use client";

import { ChevronDown, FolderTree } from "lucide-react";

import { useCategories } from "../hooks/useCategories";
import type { Category } from "../types/category.types";

interface ProductCategoryFilterProps {
  value: string;
  onChange: (value: string) => void;
}

interface CategoryOption {
  id: number;
  name: string;
  level: number;
}

function flattenCategories(
  categories: Category[],
  level = 0,
): CategoryOption[] {
  return categories.flatMap((category) => [
    {
      id: category.id,
      name: category.name,
      level,
    },
    ...flattenCategories(category.children ?? [], level + 1),
  ]);
}

export default function ProductCategoryFilter({
  value,
  onChange,
}: ProductCategoryFilterProps) {
  const { data, isLoading, isError } = useCategories();

  const categories = data?.data ?? [];
  const options = flattenCategories(categories);

  return (
    <div className="w-full space-y-2">
      <label
        htmlFor="product-category"
        className="flex items-center gap-2 text-sm font-semibold text-foreground"
      >
        <FolderTree size={17} />
        دسته‌بندی محصولات
      </label>

      <div className="relative">
        <select
          id="product-category"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={isLoading || isError}
          className="h-11 w-full appearance-none rounded-xl border border-border bg-background px-3 pl-10 text-sm text-foreground outline-none transition-colors focus:border-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">همه دسته‌بندی‌ها</option>

          {options.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {"　".repeat(category.level)}
              {category.level > 0 ? "↳ " : ""}
              {category.name}
            </option>
          ))}
        </select>

        <ChevronDown
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
      </div>

      {isLoading && (
        <p className="text-xs text-muted-foreground">
          در حال دریافت دسته‌بندی‌ها...
        </p>
      )}

      {isError && (
        <p className="text-xs text-destructive">
          دریافت دسته‌بندی‌ها با خطا مواجه شد.
        </p>
      )}

      {!isLoading && !isError && options.length === 0 && (
        <p className="text-xs text-muted-foreground">
          هنوز دسته‌بندی فعالی ثبت نشده است.
        </p>
      )}
    </div>
  );
}
