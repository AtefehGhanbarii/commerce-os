"use client";

import { useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  ShoppingBag,
  ClipboardList,
  Clock3,
  CheckCircle2,
  PackageCheck,
  XCircle,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

import { useOrders, useOrderStats } from "../hooks/useOrders";
import type { OrderStatus } from "../types/order.types";
import { OrderCard } from "./OrderCard";

type OrderFilter = OrderStatus | "ALL";

const ORDER_LIMIT = 5;

const tabs: {
  value: OrderFilter;
  label: string;
}[] = [
  { value: "ALL", label: "همه سفارش‌ها" },
  { value: "PENDING_PAYMENT", label: "در انتظار پرداخت" },
  { value: "CONFIRMED", label: "تأیید شده" },
  { value: "PROCESSING", label: "در حال پردازش" },
  { value: "SHIPPED", label: "ارسال شده" },
  { value: "DELIVERED", label: "تحویل شده" },
  { value: "CANCELLED", label: "لغو شده" },
];

const numberFormatter = new Intl.NumberFormat("fa-IR");

export function OrderList() {
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // دریافت سفارش‌های صفحه فعلی
  const { data, isLoading, isError, refetch, isFetching } = useOrders({
    page: currentPage,
    limit: ORDER_LIMIT,
    ...(activeFilter !== "ALL" && {
      status: activeFilter,
    }),
  });

  // دریافت آمار کلی سفارش‌ها
  const { data: statsResponse, isLoading: isStatsLoading } = useOrderStats();

  const stats = statsResponse?.data;

  const countByStatus: Record<OrderStatus, number> = {
    PENDING_PAYMENT: stats?.PENDING_PAYMENT ?? 0,
    CONFIRMED: stats?.CONFIRMED ?? 0,
    PROCESSING: stats?.PROCESSING ?? 0,
    SHIPPED: stats?.SHIPPED ?? 0,
    DELIVERED: stats?.DELIVERED ?? 0,
    CANCELLED: stats?.CANCELLED ?? 0,
  };

  const totalOrders = stats?.total ?? 0;

  const activeOrders =
    countByStatus.CONFIRMED + countByStatus.PROCESSING + countByStatus.SHIPPED;

  const statistics = [
    {
      label: "کل سفارش‌ها",
      value: totalOrders,
      icon: ClipboardList,
      iconClass: "bg-slate-100 text-slate-600",
    },
    {
      label: "در انتظار پرداخت",
      value: countByStatus.PENDING_PAYMENT,
      icon: Clock3,
      iconClass: "bg-amber-50 text-amber-700",
    },
    {
      label: "در حال انجام",
      value: activeOrders,
      icon: PackageCheck,
      iconClass: "bg-blue-50 text-blue-700",
    },
    {
      label: "تحویل شده",
      value: countByStatus.DELIVERED,
      icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-700",
    },
  ];

  const orders = data?.data ?? [];
  const pagination = data?.pagination;

  const totalPages = pagination?.totalPages ?? 1;
  const totalFilteredOrders = pagination?.total ?? 0;

  const startOrder =
    totalFilteredOrders === 0 ? 0 : (currentPage - 1) * ORDER_LIMIT + 1;

  const endOrder = Math.min(currentPage * ORDER_LIMIT, totalFilteredOrders);

  // تغییر فیلتر و بازگشت به صفحه اول
  function handleFilterChange(filter: OrderFilter) {
    setActiveFilter(filter);
    setCurrentPage(1);
  }

  function handlePreviousPage() {
    setCurrentPage((previous) => Math.max(1, previous - 1));
  }

  function handleNextPage() {
    setCurrentPage((previous) => Math.min(totalPages, previous + 1));
  }

  // شماره صفحات قابل نمایش
  function getPageNumbers() {
    const pages = new Set<number>();

    pages.add(1);
    pages.add(totalPages);

    for (
      let page = Math.max(1, currentPage - 1);
      page <= Math.min(totalPages, currentPage + 1);
      page++
    ) {
      pages.add(page);
    }

    return Array.from(pages).sort((a, b) => a - b);
  }

  const pageNumbers = getPageNumbers();

  // Loading اولیه سفارش‌ها
  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl bg-muted/50"
            />
          ))}
        </div>

        <div className="h-14 animate-pulse rounded-xl bg-muted/50" />

        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-2xl border border-border bg-muted/50"
          />
        ))}
      </div>
    );
  }

  // خطای دریافت سفارش‌ها
  if (isError) {
    return (
      <div className="rounded-2xl border border-border p-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-5 text-muted-foreground" />
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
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

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
              className="rounded-2xl border border-border bg-background p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex size-10 items-center justify-center rounded-xl ${item.iconClass}`}
                >
                  <Icon className="size-5" />
                </div>

                <span className="text-2xl font-bold tabular-nums text-foreground">
                  {isStatsLoading ? "..." : numberFormatter.format(item.value)}
                </span>
              </div>

              <p className="mt-3 text-xs font-medium text-muted-foreground sm:text-sm">
                {item.label}
              </p>
            </article>
          );
        })}
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-border bg-background p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            فیلتر سفارش‌ها
          </h2>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            به‌روزرسانی
          </button>
        </div>

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {tabs.map((tab) => {
            const count =
              tab.value === "ALL" ? totalOrders : countByStatus[tab.value];

            const isActive = activeFilter === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleFilterChange(tab.value)}
                aria-pressed={isActive}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium transition-colors sm:text-sm ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {tab.label}

                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                    isActive
                      ? "bg-primary-foreground/15 text-primary-foreground"
                      : "bg-background text-muted-foreground"
                  }`}
                >
                  {isStatsLoading ? "..." : numberFormatter.format(count)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Orders */}
      <section className="space-y-4">
        {isFetching && (
          <p className="text-xs text-muted-foreground">
            در حال به‌روزرسانی سفارش‌ها...
          </p>
        )}

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
              {activeFilter === "ALL" ? (
                <ShoppingBag className="size-6 text-muted-foreground" />
              ) : (
                <XCircle className="size-6 text-muted-foreground" />
              )}
            </div>

            <h2 className="mt-5 font-semibold text-foreground">
              {activeFilter === "ALL"
                ? "هنوز سفارشی ثبت نکرده‌ای"
                : "سفارشی با این وضعیت پیدا نشد"}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {activeFilter === "ALL"
                ? "سفارش‌های شما پس از ثبت در این قسمت نمایش داده می‌شوند."
                : "می‌توانی وضعیت دیگری را انتخاب کنی."}
            </p>

            {activeFilter === "ALL" && (
              <Link
                href="/products"
                className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
              >
                مشاهده محصولات
              </Link>
            )}
          </div>
        ) : (
          <>
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-background p-4 sm:flex-row">
                <p className="text-xs text-muted-foreground">
                  نمایش{" "}
                  <span className="font-semibold text-foreground">
                    {numberFormatter.format(startOrder)}
                  </span>
                  {" تا "}
                  <span className="font-semibold text-foreground">
                    {numberFormatter.format(endOrder)}
                  </span>
                  {" از "}
                  <span className="font-semibold text-foreground">
                    {numberFormatter.format(totalFilteredOrders)}
                  </span>
                  {" سفارش"}
                </p>

                <div className="flex items-center gap-1.5">
                  {/* Previous */}
                  <button
                    type="button"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1 || isFetching}
                    aria-label="صفحه قبلی"
                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="size-4" />
                  </button>

                  {/* Page numbers */}
                  {pageNumbers.map((page, index) => {
                    const previousPage = pageNumbers[index - 1];

                    const hasGap =
                      previousPage !== undefined && page - previousPage > 1;

                    return (
                      <span key={page} className="flex items-center gap-1.5">
                        {hasGap && (
                          <span className="px-1 text-xs text-muted-foreground">
                            ...
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          disabled={isFetching}
                          aria-label={`صفحه ${page}`}
                          aria-current={
                            currentPage === page ? "page" : undefined
                          }
                          className={`flex size-9 items-center justify-center rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                            currentPage === page
                              ? "bg-primary text-primary-foreground"
                              : "border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          {numberFormatter.format(page)}
                        </button>
                      </span>
                    );
                  })}

                  {/* Next */}
                  <button
                    type="button"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages || isFetching}
                    aria-label="صفحه بعدی"
                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
