"use client";

import {
  Bell,
  Search,
  ChevronDown,
  Menu,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

import { colors } from "@/src/styles/tokens";

interface AdminHeaderProps {
  isCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function AdminHeader({
  isCollapsed,
  onToggleSidebar,
  onOpenMobileSidebar,
}: AdminHeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-background px-4 sm:h-20 sm:px-6 lg:px-8"
      style={{ borderColor: colors.border }}
    >
      {/* Right section */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="باز کردن منوی مدیریت"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition hover:bg-muted md:hidden"
        >
          <Menu size={21} />
        </button>

        {/* Desktop sidebar toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isCollapsed ? "باز کردن سایدبار" : "جمع کردن سایدبار"}
          title={isCollapsed ? "باز کردن سایدبار" : "جمع کردن سایدبار"}
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg transition hover:bg-muted md:flex"
        >
          {isCollapsed ? (
            <PanelRightOpen size={20} />
          ) : (
            <PanelRightClose size={20} />
          )}
        </button>

        {/* Search */}
        <div
          className="flex h-10 min-w-0 w-full max-w-md items-center gap-2 rounded-lg border px-3 sm:h-11 sm:gap-3 sm:px-4"
          style={{ borderColor: colors.border }}
        >
          <Search
            size={18}
            className="shrink-0"
            style={{ color: colors.mutedForeground }}
          />

          <input
            type="search"
            placeholder="جست‌وجو در پنل مدیریت..."
            className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-muted-foreground sm:text-sm"
          />

          <span className="hidden shrink-0 rounded border px-2 py-1 text-xs text-muted-foreground sm:inline-flex">
            /
          </span>
        </div>
      </div>

      {/* Left section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          className="relative flex h-10 w-10 items-center justify-center rounded-lg transition hover:bg-muted"
          aria-label="اعلان‌ها"
        >
          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />
        </button>

        <div
          className="hidden h-8 w-px sm:block"
          style={{ backgroundColor: colors.border }}
        />

        <button
          type="button"
          className="flex items-center gap-2 rounded-lg p-1 transition hover:bg-muted sm:gap-3 sm:p-2"
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
            style={{
              backgroundColor: colors.secondary,
              color: colors.secondaryForeground,
            }}
          >
            A
          </div>

          <div className="hidden text-start sm:block">
            <p className="text-sm font-medium">مدیر فروشگاه</p>

            <p className="text-xs text-muted-foreground">مدیر سیستم</p>
          </div>

          <ChevronDown
            size={16}
            className="hidden text-muted-foreground sm:block"
          />
        </button>
      </div>
    </header>
  );
}
