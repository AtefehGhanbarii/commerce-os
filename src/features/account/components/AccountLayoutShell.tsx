"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  MapPin,
  LogOut,
  ChevronLeft,
  Store,
  UserRound,
} from "lucide-react";

import { useAuth } from "@/src/features/auth/context/AuthContext";

interface AccountLayoutShellProps {
  children: ReactNode;
}

const menuItems = [
  {
    title: "داشبورد",
    href: "/account",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "سفارش‌های من",
    href: "/account/orders",
    icon: Package,
  },
  {
    title: "آدرس‌های من",
    href: "/account/addresses",
    icon: MapPin,
  },
];

export function AccountLayoutShell({ children }: AccountLayoutShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/auth/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const isActive = (item: (typeof menuItems)[number]) => {
    if (item.exact) {
      return pathname === item.href;
    }

    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <div
      dir="rtl"
      className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">
          فروشگاه
        </Link>

        <ChevronLeft size={14} />

        <span className="text-foreground">حساب کاربری</span>
      </div>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">
          پنل کاربری
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          مدیریت سفارش‌ها و اطلاعات حساب کاربری
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-7">
        {/* Sidebar */}
        <aside className="min-w-0 lg:sticky lg:top-6">
          <div className="overflow-hidden rounded-2xl border border-border bg-background">
            {/* User Info */}
            <div className="border-b border-border p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface">
                  <UserRound
                    size={24}
                    className="text-foreground"
                    strokeWidth={1.6}
                  />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">
                    {user?.name || "کاربر عزیز"}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    حساب کاربری من
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="p-3">
              <p className="mb-3 px-3 text-[11px] font-medium text-muted-foreground">
                منوی حساب کاربری
              </p>

              <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-xs font-medium transition-colors sm:text-sm lg:w-full ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-surface hover:text-foreground"
                      }`}
                    >
                      <Icon size={19} strokeWidth={1.8} />

                      <span>{item.title}</span>

                      {active && <ChevronLeft size={15} className="mr-auto" />}
                    </Link>
                  );
                })}
              </div>
            </nav>

            {/* Footer Actions */}
            <div className="border-t border-border p-3">
              <Link
                href="/products"
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <Store size={19} strokeWidth={1.8} />
                بازگشت به فروشگاه
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-danger transition-colors hover:bg-danger/5"
              >
                <LogOut size={19} strokeWidth={1.8} />
                خروج از حساب
              </button>
            </div>
          </div>
        </aside>

        {/* Page Content */}
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
