"use client";

import { useState } from "react";
import Link from "next/link";

import { ChevronDown, Flame, Headphones, Menu, Percent } from "lucide-react";

import { CategoryMenu } from "./CategoryMenu";
import type { Category } from "@/src/features/products/types/category.types";

interface StoreNavigationProps {
  categories: Category[];
}

export function StoreNavigation({ categories }: StoreNavigationProps) {
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);

  function closeMenu() {
    setIsCategoryMenuOpen(false);
  }

  return (
    <nav
      className="relative hidden border-b border-border lg:block"
      onMouseLeave={closeMenu}
    >
      <div className="mx-auto flex max-w-[1440px] items-center gap-7 px-8">
        <button
          type="button"
          onMouseEnter={() => setIsCategoryMenuOpen(true)}
          onClick={() => setIsCategoryMenuOpen((prev) => !prev)}
          aria-expanded={isCategoryMenuOpen}
          className={`flex items-center gap-2 border-b-2 py-4 text-sm font-bold transition-colors ${
            isCategoryMenuOpen
              ? "border-primary text-primary"
              : "border-transparent text-foreground hover:text-primary"
          }`}
        >
          <Menu size={19} />
          دسته‌بندی کالاها
          <ChevronDown size={15} />
        </button>

        <Link
          href="/products"
          className="flex items-center gap-2 py-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <Flame size={17} />
          پرفروش‌ترین‌ها
        </Link>

        <Link
          href="/products"
          className="flex items-center gap-2 py-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <Percent size={17} />
          پیشنهادهای ویژه
        </Link>

        <Link
          href="/products"
          className="flex items-center gap-2 py-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <Headphones size={17} />
          همه محصولات
        </Link>
      </div>

      <CategoryMenu
        isOpen={isCategoryMenuOpen}
        categories={categories}
        onClose={closeMenu}
      />
    </nav>
  );
}
