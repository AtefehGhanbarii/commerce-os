"use client";

import { RefreshCw, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useOrders } from "../hooks/useOrders";
import { OrderCard } from "./OrderCard";

export function OrderList() {
  const { data, isLoading, isError, refetch, isFetching } = useOrders({
    page: 1,
    limit: 10,
  });

  const orders = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-2xl border border-border bg-muted/50"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">
          دریافت سفارش‌ها با خطا مواجه شد.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary"
        >
          <RefreshCw className="size-4" />
          تلاش مجدد
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-6 text-muted-foreground" />
        </div>

        <h2 className="mt-5 font-semibold text-foreground">
          هنوز سفارشی ثبت نکرده‌ای
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          سفارش‌های شما پس از ثبت در این قسمت نمایش داده می‌شوند.
        </p>

        <Link
          href="/products"
          className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
        >
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isFetching && (
        <p className="text-xs text-muted-foreground">
          در حال به‌روزرسانی سفارش‌ها...
        </p>
      )}

      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}
