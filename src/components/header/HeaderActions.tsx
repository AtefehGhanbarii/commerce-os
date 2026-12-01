"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  UserRound,
} from "lucide-react";

interface HeaderUser {
  name: string;
  role: string;
}

interface HeaderActionsProps {
  user: HeaderUser | null;
  isLoading: boolean;
  cartCount: number;
  onLogout: () => Promise<void>;
}

export function HeaderActions({
  user,
  isLoading,
  cartCount,
  onLogout,
}: HeaderActionsProps) {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);

  async function handleLogout() {
    try {
      await onLogout();
    } finally {
      setIsAccountMenuOpen(false);
    }
  }

  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-4">
      {/* Account */}
      {isLoading ? (
        <div className="h-10 w-24 animate-pulse rounded-lg bg-surface" />
      ) : user ? (
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsAccountMenuOpen((prev) => !prev)}
            aria-expanded={isAccountMenuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-foreground transition-colors hover:bg-surface-hover sm:px-3"
          >
            <UserRound size={20} />

            <span className="hidden max-w-28 truncate sm:block">
              {user.name}
            </span>

            <ChevronDown size={15} />
          </button>

          {isAccountMenuOpen && (
            <div
              role="menu"
              className="absolute left-0 top-full z-[60] mt-2 w-52 rounded-xl border border-border bg-background p-2 shadow-xl"
            >
              <Link
                href="/account"
                role="menuitem"
                onClick={() => setIsAccountMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-surface-hover"
              >
                <UserRound size={18} />
                حساب کاربری
              </Link>

              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  role="menuitem"
                  onClick={() => setIsAccountMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-surface-hover"
                >
                  <LayoutDashboard size={18} />
                  پنل مدیریت
                </Link>
              )}

              <div className="my-1 border-t border-border" />

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-danger transition-colors hover:bg-surface-hover"
              >
                <LogOut size={18} />
                خروج از حساب
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="hidden items-center gap-2 sm:flex">
          <Link
            href="/auth/login"
            className="rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
          >
            ورود
          </Link>

          <Link
            href="/auth/register"
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            ثبت‌نام
          </Link>
        </div>
      )}

      {/* Cart */}
      <Link
        href="/cart"
        aria-label="سبد خرید"
        className="relative flex items-center justify-center rounded-lg p-2 text-foreground transition-colors hover:bg-surface-hover"
      >
        <ShoppingCart size={23} />

        {cartCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-medium text-primary-foreground">
            {cartCount}
          </span>
        )}
      </Link>
    </div>
  );
}
