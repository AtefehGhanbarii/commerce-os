"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  Settings,
  MessageSquare,
  Truck,
  CreditCard,
  X,
} from "lucide-react";

import { colors } from "@/src/styles/tokens";

interface AdminSidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  {
    title: "داشبورد",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "محصولات",
    href: "/admin/products",
    icon: Package,
  },
  {
    title: "سفارش‌ها",
    href: "/admin/orders",
    icon: ShoppingCart,
  },

  {
    title: "نظرات کاربران",
    href: "/admin/reviews",
    icon: MessageSquare,
  },

  {
    title: "مشتریان",
    href: "/admin/customers",
    icon: Users,
  },
  {
    title: "گزارش‌ها و تحلیل‌ها",
    href: "/admin/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    title: "دسته‌بندی‌ها",
    href: "/admin/categories",
    icon: Tags,
  },
  {
    title: "روش‌های ارسال",
    href: "/admin/shipping",
    icon: Truck,
  },
  {
    title: "درگاه‌های پرداخت",
    href: "/admin/payment-gateways",
    icon: CreditCard,
  },
];

export function AdminSidebar({
  isCollapsed,
  isMobileOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label="بستن منوی مدیریت"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 md:hidden ${
          isMobileOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      <aside
        className={`
          fixed right-0 top-0 z-50 flex h-dvh shrink-0 flex-col
          transition-all duration-300
          md:sticky md:z-30 md:translate-x-0
          ${isCollapsed ? "md:w-20" : "md:w-64"}
          w-72
          ${isMobileOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"}
        `}
        style={{
          backgroundColor: colors.sidebar,
          color: colors.sidebarForeground,
        }}
      >
        {/* Logo */}
        <div
          className={`flex h-20 shrink-0 items-center border-b ${
            isCollapsed ? "justify-center px-2" : "justify-between px-6"
          }`}
          style={{ borderColor: colors.sidebarBorder }}
        >
          <span
            className={`text-xl font-bold tracking-tight ${
              isCollapsed ? "md:hidden" : ""
            }`}
          >
            پنل مدیریت
          </span>

          {isCollapsed && (
            <span className="hidden text-lg font-bold md:block">C</span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن منو"
            className="rounded-lg p-2 transition hover:bg-white/10 md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="admin-sidebar-scroll flex-1 space-y-2 overflow-y-auto px-3 py-6">
          <p
            className={`mb-4 px-3 text-xs font-semibold uppercase tracking-wider ${
              isCollapsed ? "md:hidden" : ""
            }`}
            style={{ color: colors.sidebarMuted }}
          >
            فضای کاری
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.title : undefined}
                onClick={onClose}
                className={`flex items-center rounded-xl py-3 text-sm transition-colors ${
                  isCollapsed ? "justify-center px-2 md:px-0" : "gap-3 px-3"
                }`}
                style={{
                  color: active
                    ? colors.sidebarForeground
                    : colors.sidebarMuted,
                  backgroundColor: active ? colors.sidebarHover : "transparent",
                }}
              >
                <Icon size={20} strokeWidth={1.8} className="shrink-0" />

                <span className={isCollapsed ? "md:hidden" : ""}>
                  {item.title}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div
          className="shrink-0 border-t p-3"
          style={{ borderColor: colors.sidebarBorder }}
        >
          <Link
            href="/admin/settings"
            title={isCollapsed ? "تنظیمات" : undefined}
            onClick={onClose}
            className={`flex items-center rounded-xl py-3 text-sm transition-colors hover:bg-white/10 ${
              isCollapsed ? "justify-center px-2 md:px-0" : "gap-3 px-3"
            }`}
            style={{ color: colors.sidebarMuted }}
          >
            <Settings size={20} strokeWidth={1.8} />

            <span className={isCollapsed ? "md:hidden" : ""}>تنظیمات</span>
          </Link>

          <div
            className={`mt-3 flex items-center rounded-xl py-3 ${
              isCollapsed ? "justify-center px-1 md:px-0" : "gap-3 px-3"
            }`}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
              style={{
                backgroundColor: colors.sidebarHover,
                color: colors.sidebarForeground,
              }}
            >
              A
            </div>

            <div className={isCollapsed ? "md:hidden" : ""}>
              <p className="text-sm font-medium">کاربر ادمین</p>

              <p className="text-xs" style={{ color: colors.sidebarMuted }}>
                مدیر فروشگاه
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
