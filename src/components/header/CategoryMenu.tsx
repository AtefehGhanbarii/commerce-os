"use client";

import { useState } from "react";
import Link from "next/link";

import { BookOpen, ChevronLeft, Home, Shirt, Smartphone } from "lucide-react";

import type { CategoryIcon, StoreCategory } from "./data/category-menu.data";

interface CategoryMenuProps {
  isOpen: boolean;
  categories: StoreCategory[];
  onClose: () => void;
}

const categoryIcons = {
  smartphone: Smartphone,
  "book-open": BookOpen,
  shirt: Shirt,
  home: Home,
} satisfies Record<CategoryIcon, typeof Smartphone>;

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

  return (
    <div className="absolute inset-x-0 top-full z-[55] border-b border-border bg-background shadow-xl">
      <div className="mx-auto grid max-w-[1440px] grid-cols-[230px_minmax(0,1fr)] px-8 py-6">
        {/* Category List */}
        <div className="border-l border-border pl-4">
          <h3 className="mb-4 text-sm font-bold text-foreground">
            دسته‌بندی محصولات
          </h3>

          <div className="space-y-1">
            {categories.map((category, index) => {
              const Icon = categoryIcons[category.icon];

              return (
                <button
                  key={category.title}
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
                    {category.title}
                  </span>

                  <ChevronLeft size={15} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Submenus */}
        <div className="grid grid-cols-2 gap-8 px-8 xl:grid-cols-3">
          {selectedCategory.columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 text-sm font-bold text-foreground">
                {column.title}
              </h3>

              <div className="space-y-3">
                {column.items.map((item) => (
                  <Link
                    key={item}
                    href={selectedCategory.href}
                    onClick={onClose}
                    className="block text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          <div className="col-span-full mt-2 border-t border-border pt-4">
            <Link
              href={selectedCategory.href}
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
