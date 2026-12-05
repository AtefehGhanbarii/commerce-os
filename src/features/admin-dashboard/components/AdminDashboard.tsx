"use client";

import {
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";

import { RecentOrders } from "@/src/components/admin/dashboard/RecentOrders";
import { SalesChart } from "@/src/components/admin/dashboard/SalesChart";
import { StatCard } from "@/src/components/admin/dashboard/StatCard";

import { useAdminDashboard } from "../hooks/useAdminDashboard";

const numberFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${numberFormatter.format(price)} تومان`;
}

function DashboardLoadingState() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">داشبورد</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          در حال دریافت اطلاعات فروشگاه...
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-xl border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-[370px] animate-pulse rounded-xl border border-border bg-surface" />
      <div className="h-[300px] animate-pulse rounded-xl border border-border bg-surface" />
    </div>
  );
}

export function AdminDashboard() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useAdminDashboard();

  if (isLoading) {
    return <DashboardLoadingState />;
  }

  if (isError || !data?.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">داشبورد</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            نمای کلی وضعیت فروشگاه
          </p>
        </div>

        <section className="rounded-xl border border-border bg-background px-5 py-14 text-center">
          <p className="font-medium text-danger">
            دریافت اطلاعات داشبورد با خطا مواجه شد.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "لطفاً اتصال سرور را بررسی و دوباره تلاش کنید."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            تلاش مجدد
          </button>
        </section>
      </div>
    );
  }

  const { summary, salesByMonth, recentOrders } = data.data;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">داشبورد</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            نمای کلی وضعیت فروشگاه بر اساس اطلاعات ثبت‌شده در سیستم
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-border px-4 text-sm font-medium transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">نمای کلی فروشگاه</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="مجموع فروش"
            value={formatPrice(summary.totalSales)}
            description="جمع سفارش‌های پرداخت‌شده، به تومان"
            icon={Wallet}
          />

          <StatCard
            title="تعداد سفارش‌ها"
            value={numberFormatter.format(summary.totalOrders)}
            description="تمام سفارش‌های ثبت‌شده"
            icon={ShoppingBag}
          />

          <StatCard
            title="تعداد محصولات"
            value={numberFormatter.format(summary.totalProducts)}
            description="شامل محصولات پیش‌نویس و آرشیوشده"
            icon={Package}
          />

          <StatCard
            title="تعداد مشتریان"
            value={numberFormatter.format(summary.totalCustomers)}
            description="حساب‌های کاربری با نقش مشتری"
            icon={Users}
          />
        </div>
      </section>

      <SalesChart data={salesByMonth} />

      <RecentOrders orders={recentOrders} />
    </div>
  );
}
