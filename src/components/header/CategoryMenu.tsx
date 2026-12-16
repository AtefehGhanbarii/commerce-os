"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ChevronLeft,
  Gamepad2,
  Home,
  Package,
  Smartphone,
  Puzzle,
  Watch,
} from "lucide-react";

import type { Category } from "@/src/features/products/types/category.types";

interface CategoryMenuProps {
  isOpen: boolean;
  categories: Category[];
  onClose: () => void;
}

const categoryIcons = {
  "mobile-accessories": Smartphone,
  "digital-gadgets": Watch,
  gaming: Gamepad2,
  "kids-toys": Puzzle,
  "smart-home": Home,
};

export function CategoryMenu({
  isOpen,
  categories,
  onClose,
}: CategoryMenuProps) {
  const [activeCategory, setActiveCategory] = useState(0);

  if (!isOpen || categories.length === 0) {
    return null;
  }

  const selectedCategory = categories[activeCategory];

  if (!selectedCategory) {
    return null;
  }

  const SelectedIcon =
    categoryIcons[selectedCategory.slug as keyof typeof categoryIcons] ??
    Package;

  return (
    <div className="absolute inset-x-0 top-full z-[55] border-b border-border bg-background shadow-xl">
      <div className="mx-auto grid max-w-[1440px] grid-cols-[230px_minmax(0,1fr)] px-8 py-6">
        <div className="border-l border-border pl-4">
          <h3 className="mb-4 text-sm font-bold text-foreground">
            دسته‌بندی محصولات
          </h3>

          <div className="space-y-1">
            {categories.map((category, index) => {
              const Icon =
                categoryIcons[category.slug as keyof typeof categoryIcons] ??
                Package;

              return (
                <button
                  key={category.id}
                  type="button"
                  onMouseEnter={() => setActiveCategory(index)}
                  onClick={() => setActiveCategory(index)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-right text-sm transition-colors ${
                    activeCategory === index
                      ? "bg-surface text-primary"
                      : "text-muted-foreground hover:bg-surface"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={19} />
                    {category.name}
                  </span>

                  <ChevronLeft size={15} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-8">
          <div className="mb-4 flex items-center gap-2">
            <SelectedIcon size={18} className="text-primary" />

            <h3 className="text-sm font-bold text-foreground">
              {selectedCategory.name}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
            {(selectedCategory.children ?? []).map((child) => (
              <Link
                key={child.id}
                href={`/products?categoryId=${child.id}`}
                onClick={onClose}
                className="block rounded-lg px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-primary"
              >
                {child.name}
              </Link>
            ))}
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <Link
              href={`/products?categoryId=${selectedCategory.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:opacity-75"
            >
              مشاهده همه محصولات این دسته
              <ChevronLeft size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
