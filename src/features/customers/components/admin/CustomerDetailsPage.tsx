"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Mail,
  Phone,
  RefreshCw,
  ShoppingBag,
  UserRound,
} from "lucide-react";

import { useCustomerDetails } from "../../hooks/useCustomers";

import type {
  CustomerOrder,
  CustomerOrderItem,
} from "../../types/customer.types";

const ORDER_STATUS_LABELS: Record<CustomerOrder["status"], string> = {
  PENDING_PAYMENT: "در انتظار پرداخت",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
};

const PAYMENT_STATUS_LABELS: Record<CustomerOrder["paymentStatus"], string> = {
  PENDING: "در انتظار پرداخت",
  SUCCESS: "پرداخت موفق",
  FAILED: "پرداخت ناموفق",
  REFUNDED: "مسترد شده",
};

const ORDER_STATUS_STYLES: Record<CustomerOrder["status"], string> = {
  PENDING_PAYMENT: "bg-warning/10 text-warning",
  CONFIRMED: "bg-info/10 text-info",
  PROCESSING: "bg-info/10 text-info",
  SHIPPED: "bg-primary/10 text-primary",
  DELIVERED: "bg-success/10 text-success",
  CANCELLED: "bg-danger/10 text-danger",
};

const PAYMENT_STATUS_STYLES: Record<CustomerOrder["paymentStatus"], string> = {
  PENDING: "bg-warning/10 text-warning",
  SUCCESS: "bg-success/10 text-success",
  FAILED: "bg-danger/10 text-danger",
  REFUNDED: "bg-muted text-muted-foreground",
};

function formatPrice(price: number) {
  return `${price.toLocaleString("fa-IR")} تومان`;
}

function formatDate(date: string | null, withTime = false) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(withTime
      ? {
          hour: "2-digit",
          minute: "2-digit",
        }
      : {}),
  }).format(new Date(date));
}

function StatusBadge({
  label,
  className,
}: {
  label: string;
  className: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}

function OrderItems({ items }: { items: CustomerOrderItem[] }) {
  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        {totalQuantity.toLocaleString("fa-IR")} عدد کالا
      </p>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="min-w-0 truncate">{item.productTitle}</span>
            <span className="shrink-0 text-muted-foreground">
              {item.quantity.toLocaleString("fa-IR")} عدد
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CustomerDetailsPage({ customerId }: { customerId: number }) {
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch, isFetching } =
    useCustomerDetails(customerId, page, 10);

  const details = data?.data;
  const customer = details?.customer;
  const orders = details?.orders ?? [];
  const pagination = details?.pagination;

  if (isPending) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-surface" />
        <div className="h-36 animate-pulse rounded-2xl bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl bg-surface" />
      </div>
    );
  }

  if (isError || !customer) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-background px-5 py-16 text-center">
        <UserRound size={32} className="text-muted-foreground" />

        <h1 className="font-semibold">دریافت اطلاعات مشتری امکان‌پذیر نیست</h1>

        <p className="text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "مشتری موردنظر پیدا نشد یا مشکلی در ارتباط با سرور وجود دارد."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
        >
          تلاش مجدد
        </button>

        <Link
          href="/admin/customers"
          className="text-sm text-primary hover:underline"
        >
          بازگشت به فهرست مشتریان
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/customers"
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
          >
            <ArrowRight size={16} />
            بازگشت به مشتریان
          </Link>

          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            جزئیات مشتری
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            اطلاعات حساب و سوابق سفارش‌های این مشتری
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition hover:bg-surface disabled:opacity-50"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      {/* Customer information */}
      <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
            {customer.name.trim().charAt(0) || "؟"}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold">{customer.name}</h2>

            <p dir="ltr" className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              {customer.phone ? <><Phone size={15} />{customer.phone}</> : <><Mail size={15} />{customer.email || "بدون ایمیل"}</>}
            </p>

            <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays size={14} />
              تاریخ عضویت: {formatDate(customer.createdAt)}
            </p>
          </div>

          <div className="rounded-xl bg-surface px-4 py-3 text-sm">
            <p className="text-xs text-muted-foreground">شناسه مشتری</p>
            <p className="mt-1 font-semibold tabular-nums">
              {customer.id.toLocaleString("fa-IR")}
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-background p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShoppingBag size={21} />
            </div>
            <p className="text-sm text-muted-foreground">تعداد کل سفارش‌ها</p>
          </div>

          <p className="mt-4 text-2xl font-bold tabular-nums">
            {customer.totalOrders.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-background p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10 text-success">
              <ShoppingBag size={21} />
            </div>
            <p className="text-sm text-muted-foreground">مجموع خرید موفق</p>
          </div>

          <p className="mt-4 text-xl font-bold tabular-nums">
            {formatPrice(customer.totalPurchases)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-background p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-info/10 text-info">
              <CalendarDays size={21} />
            </div>
            <p className="text-sm text-muted-foreground">آخرین سفارش</p>
          </div>

          <p className="mt-4 text-base font-bold">
            {customer.lastOrderAt
              ? formatDate(customer.lastOrderAt)
              : "بدون سفارش"}
          </p>
        </div>
      </section>

      {/* Orders */}
      <section className="overflow-hidden rounded-2xl border border-border bg-background">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <h2 className="font-semibold">سوابق سفارش‌ها</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {pagination
              ? `${pagination.total.toLocaleString("fa-IR")} سفارش ثبت‌شده`
              : "فهرست سفارش‌های مشتری"}
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted-foreground">
              <ShoppingBag size={26} />
            </div>

            <h3 className="font-semibold">هنوز سفارشی ثبت نشده است</h3>

            <p className="text-sm text-muted-foreground">
              پس از ثبت سفارش توسط این مشتری، سوابق خرید در این قسمت نمایش داده
              می‌شود.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1050px] text-right text-sm">
                <thead className="bg-surface text-muted-foreground">
                  <tr>
                    <th className="px-5 py-4 font-medium">شماره سفارش</th>
                    <th className="px-5 py-4 font-medium">تاریخ ثبت</th>
                    <th className="px-5 py-4 font-medium">اقلام سفارش</th>
                    <th className="px-5 py-4 font-medium">مبلغ کل</th>
                    <th className="px-5 py-4 font-medium">وضعیت سفارش</th>
                    <th className="px-5 py-4 font-medium">وضعیت پرداخت</th>
                    <th className="px-5 py-4 font-medium">عملیات</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-t border-border align-top transition hover:bg-surface"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold">
                        <bdi>{order.orderNumber}</bdi>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {formatDate(order.createdAt, true)}
                      </td>

                      <td className="max-w-[280px] px-5 py-4">
                        <OrderItems items={order.items} />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium">
                        {formatPrice(order.totalAmount)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge
                          label={ORDER_STATUS_LABELS[order.status]}
                          className={ORDER_STATUS_STYLES[order.status]}
                        />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge
                          label={PAYMENT_STATUS_LABELS[order.paymentStatus]}
                          className={PAYMENT_STATUS_STYLES[order.paymentStatus]}
                        />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                        >
                          جزئیات سفارش
                          <ExternalLink size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile and tablet */}
            <div className="divide-y divide-border lg:hidden">
              {orders.map((order) => (
                <article key={order.id} className="space-y-4 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        شماره سفارش
                      </p>
                      <p className="mt-1 font-semibold">
                        <bdi>{order.orderNumber}</bdi>
                      </p>
                    </div>

                    <p className="text-sm font-bold">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    {formatDate(order.createdAt, true)}
                  </p>

                  <div className="rounded-xl bg-surface p-3">
                    <OrderItems items={order.items} />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge
                      label={ORDER_STATUS_LABELS[order.status]}
                      className={ORDER_STATUS_STYLES[order.status]}
                    />
                    <StatusBadge
                      label={PAYMENT_STATUS_LABELS[order.paymentStatus]}
                      className={PAYMENT_STATUS_STYLES[order.paymentStatus]}
                    />
                  </div>

                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="flex h-10 items-center justify-center gap-2 rounded-xl border border-border text-sm font-medium transition hover:border-primary hover:text-primary"
                  >
                    مشاهده جزئیات سفارش
                    <ExternalLink size={14} />
                  </Link>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col gap-4 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-sm text-muted-foreground">
                  صفحه {pagination.page.toLocaleString("fa-IR")} از{" "}
                  {pagination.totalPages.toLocaleString("fa-IR")}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                    قبلی
                  </button>

                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    بعدی
                    <ChevronLeft size={16} />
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
