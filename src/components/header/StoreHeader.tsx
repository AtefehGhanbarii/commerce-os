"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";

import { useCartStore } from "@/src/store/cart-store";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useCategories } from "@/src/features/products/hooks/useCategories";

import { HeaderSearch } from "./HeaderSearch";
import { HeaderActions } from "./HeaderActions";
import { StoreNavigation } from "./StoreNavigation";
import { MobileMenu } from "./MobileMenu";

export function StoreHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cartCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );

  const { user, isLoading, logout } = useAuth();
  const { data: categoriesData } = useCategories();

  const categories = categoriesData?.data ?? [];

  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  async function handleLogout() {
    await logout();
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-background">
      <div className="bg-zinc-900 px-4 py-2 text-center text-xs text-white">
        <Link href="/products">تجربه خریدی متفاوت با Commerce OS</Link>
      </div>

      <div className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
                <ShoppingBag size={19} />
              </span>

              <span className="text-lg font-bold tracking-tight">
                Commerce OS
              </span>
            </Link>

            <div className="hidden flex-1 md:block">
              <HeaderSearch variant="desktop" />
            </div>

            <HeaderActions
              user={user}
              isLoading={isLoading}
              cartCount={cartCount}
              onLogout={handleLogout}
            />
          </div>

          <div className="flex items-center gap-3 pb-3 md:hidden">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? "بستن منو" : "باز کردن منو"}
              aria-expanded={isMobileMenuOpen}
              className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted"
            >
              {isMobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div className="min-w-0 flex-1">
              <HeaderSearch
                variant="mobile"
                onSearchComplete={closeMobileMenu}
              />
            </div>
          </div>
        </div>
      </div>

      <StoreNavigation categories={categories} />

      <MobileMenu
        isOpen={isMobileMenuOpen}
        categories={categories}
        user={user}
        isLoading={isLoading}
        onClose={closeMobileMenu}
        onLogout={handleLogout}
      />
    </header>
  );
}
