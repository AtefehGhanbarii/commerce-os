"use client";

import Link from "next/link";

import {
  ChevronLeft,
  Flame,
  Gamepad2,
  Home,
  LogOut,
  Package,
  Percent,
  Puzzle,
  ShoppingBag,
  Smartphone,
  Watch,
} from "lucide-react";

import type { Category } from "@/src/features/products/types/category.types";

interface MobileMenuProps {
  isOpen: boolean;
  categories: Category[];
  user: {
    name: string;
    role: string;
  } | null;
  isLoading: boolean;
  onClose: () => void;
  onLogout: () => Promise<void>;
}

const categoryIcons = {
  "mobile-accessories": Smartphone,
  "digital-gadgets": Watch,
  gaming: Gamepad2,
  "kids-toys": Puzzle,
  "smart-home": Home,
};

export function MobileMenu({
  isOpen,
  categories,
  user,
  isLoading,
  onClose,
  onLogout,
}: MobileMenuProps) {
  if (!isOpen) {
    return null;
  }

  async function handleLogout() {
    try {
      await onLogout();
    } finally {
      onClose();
    }
  }

  return (
    <div className="absolute inset-x-0 top-full z-[55] max-h-[calc(100vh-120px)] overflow-y-auto border-b border-border bg-background p-4 shadow-xl lg:hidden">
      {!isLoading && !user && (
        <div className="mb-4 grid grid-cols-2 gap-2">
          <Link
            href="/auth/login"
            onClick={onClose}
            className="rounded-lg border border-border py-3 text-center text-sm font-medium"
          >
            ورود
          </Link>

          <Link
            href="/auth/register"
            onClick={onClose}
            className="rounded-lg bg-primary py-3 text-center text-sm font-medium text-primary-foreground"
          >
            ثبت‌نام
          </Link>
        </div>
      )}

      {user && (
        <div className="mb-4 rounded-xl bg-surface p-3">
          <p className="text-sm font-bold text-foreground">{user.name}</p>

          <Link
            href="/account"
            onClick={onClose}
            className="mt-2 inline-block text-xs text-muted-foreground"
          >
            مشاهده حساب کاربری
          </Link>

          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={onClose}
              className="mt-2 block text-xs text-primary"
            >
              پنل مدیریت
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex items-center gap-2 text-xs text-danger"
          >
            <LogOut size={15} />
            خروج از حساب
          </button>
        </div>
      )}

      <div className="mb-3 border-b border-border pb-3">
        <Link
          href="/products"
          onClick={onClose}
          className="flex items-center gap-3 py-3 text-sm font-bold text-foreground"
        >
          <ShoppingBag size={19} />
          همه محصولات
        </Link>
      </div>

      <h3 className="mb-3 text-sm font-bold text-foreground">
        دسته‌بندی کالاها
      </h3>

      <div className="space-y-2">
        {categories.map((category) => {
          const Icon =
            categoryIcons[category.slug as keyof typeof categoryIcons] ??
            Package;

          return (
            <Link
              key={category.id}
              href={`/products?categoryId=${category.id}`}
              onClick={onClose}
              className="flex items-center justify-between rounded-lg px-3 py-3 text-sm text-foreground transition-colors hover:bg-surface"
            >
              <span className="flex items-center gap-3">
                <Icon size={19} />
                {category.name}
              </span>

              <ChevronLeft size={16} />
            </Link>
          );
        })}
      </div>

      <div className="mt-4 border-t border-border pt-3">
        <Link
          href="/products"
          onClick={onClose}
          className="flex items-center gap-3 py-3 text-sm text-muted-foreground"
        >
          <Flame size={18} />
          پرفروش‌ترین‌ها
        </Link>

        <Link
          href="/products"
          onClick={onClose}
          className="flex items-center gap-3 py-3 text-sm text-muted-foreground"
        >
          <Percent size={18} />
          پیشنهادهای ویژه
        </Link>
      </div>
    </div>
  );
}
