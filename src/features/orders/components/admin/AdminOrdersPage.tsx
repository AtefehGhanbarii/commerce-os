"use client";

import { useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  ShoppingCart,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
} from "lucide-react";

import { useAdminOrders } from "../../hooks/useOrders";

import type {
  OrderStatus,
  PaymentStatus,
  GetAdminOrdersParams,
} from "../../types/order.types";

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "در انتظار پرداخت",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "در انتظار پرداخت",
  SUCCESS: "پرداخت موفق",
  FAILED: "پرداخت ناموفق",
  REFUNDED: "مسترد شده",
};

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-warning/10 text-warning",
  CONFIRMED: "bg-info/10 text-info",
  PROCESSING: "bg-info/10 text-info",
  SHIPPED: "bg-primary/10 text-primary",
  DELIVERED: "bg-success/10 text-success",
  CANCELLED: "bg-danger/10 text-danger",
};

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  PENDING: "bg-warning/10 text-warning",
  SUCCESS: "bg-success/10 text-success",
  FAILED: "bg-danger/10 text-danger",
  REFUNDED: "bg-muted text-muted-foreground",
};

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "SUCCESS",
  "FAILED",
  "REFUNDED",
];

function formatPrice(price: number) {
  return `${price.toLocaleString("fa-IR")} تومان`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

export function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "">("");

  const params: GetAdminOrdersParams = {
    page,
    limit: 10,
    ...(status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
  };

  const { data, isLoading, isError, error, refetch, isFetching } =
    useAdminOrders(params);

  const orders = data?.data ?? [];
  const pagination = data?.pagination;

  const handleOrderStatusChange = (value: string) => {
    setStatus(value as OrderStatus | "");
    setPage(1);
  };

  const handlePaymentStatusChange = (value: string) => {
    setPaymentStatus(value as PaymentStatus | "");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            مدیریت سفارش‌ها
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            سفارش‌های ثبت‌شده در فروشگاه را مشاهده و بررسی کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      {/* Filters */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label
            htmlFor="order-status"
            className="mb-2 block text-sm font-medium"
          >
            وضعیت سفارش
          </label>

          <select
            id="order-status"
            value={status}
            onChange={(event) => handleOrderStatusChange(event.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
          >
            <option value="">همه وضعیت‌ها</option>

            {ORDER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {ORDER_STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label
            htmlFor="payment-status"
            className="mb-2 block text-sm font-medium"
          >
            وضعیت پرداخت
          </label>

          <select
            id="payment-status"
            value={paymentStatus}
            onChange={(event) => handlePaymentStatusChange(event.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
          >
            <option value="">همه وضعیت‌ها</option>

            {PAYMENT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {PAYMENT_STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </div>

        {(status || paymentStatus) && (
          <button
            type="button"
            onClick={() => {
              setStatus("");
              setPaymentStatus("");
              setPage(1);
            }}
            className="mt-auto h-11 shrink-0 rounded-xl px-4 text-sm text-muted-foreground transition hover:bg-surface hover:text-foreground"
          >
            حذف فیلترها
          </button>
        )}
      </section>

      {/* Orders table */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-semibold">فهرست سفارش‌ها</h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {pagination
                ? `${pagination.total.toLocaleString("fa-IR")} سفارش`
                : "سفارش‌های فروشگاه"}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-lg bg-surface"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
            <p className="text-sm font-medium text-danger">
              دریافت سفارش‌ها با خطا مواجه شد.
            </p>

            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "لطفاً دوباره تلاش کنید."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              تلاش مجدد
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted-foreground">
              <ShoppingCart size={26} />
            </div>

            <h3 className="font-semibold">سفارشی پیدا نشد</h3>

            <p className="text-sm text-muted-foreground">
              {status || paymentStatus
                ? "با فیلترهای انتخاب‌شده سفارشی وجود ندارد."
                : "هنوز هیچ سفارشی در فروشگاه ثبت نشده است."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-right text-sm">
                <thead className="bg-surface text-muted-foreground">
                  <tr>
                    <th className="px-5 py-4 font-medium">شماره سفارش</th>
                    <th className="px-5 py-4 font-medium">گیرنده</th>
                    <th className="px-5 py-4 font-medium">شماره تماس</th>
                    <th className="px-5 py-4 font-medium">تاریخ ثبت</th>
                    <th className="px-5 py-4 font-medium">تعداد اقلام</th>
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
                      className="border-t border-border transition hover:bg-surface"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-2 text-primary transition hover:underline"
                          title="مشاهده جزئیات سفارش"
                        >
                          <bdi>{order.orderNumber}</bdi>
                          <ExternalLink size={14} />
                        </Link>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {order.recipientName}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <bdi>{order.phone}</bdi>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {order.items
                          .reduce((total, item) => total + item.quantity, 0)
                          .toLocaleString("fa-IR")}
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
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                        >
                          مشاهده جزئیات
                          <ExternalLink size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col gap-4 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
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
