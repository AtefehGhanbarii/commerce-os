"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Package, Clock3 } from "lucide-react";

import type { Order } from "../types/order.types";

interface OrderCardProps {
  order: Order;
}

const numberFormatter = new Intl.NumberFormat("fa-IR");

const orderStatusConfig = {
  PENDING_PAYMENT: {
    label: "در انتظار پرداخت",
    className: "bg-amber-50 text-amber-700",
  },
  CONFIRMED: {
    label: "تأیید شده",
    className: "bg-blue-50 text-blue-700",
  },
  PROCESSING: {
    label: "در حال پردازش",
    className: "bg-indigo-50 text-indigo-700",
  },
  SHIPPED: {
    label: "ارسال شده",
    className: "bg-violet-50 text-violet-700",
  },
  DELIVERED: {
    label: "تحویل شده",
    className: "bg-emerald-50 text-emerald-700",
  },
  CANCELLED: {
    label: "لغو شده",
    className: "bg-red-50 text-red-700",
  },
} as const;

const paymentStatusConfig = {
  FAILED: {
    label: "پرداخت ناموفق",
    className: "bg-red-50 text-red-700",
  },
  REFUNDED: {
    label: "مبلغ مسترد شده",
    className: "bg-slate-100 text-slate-700",
  },
} as const;

function formatPrice(price: number) {
  return `${numberFormatter.format(price)} تومان`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(date));
}

function getRemainingTime(expiresAt: string | null) {
  if (!expiresAt) return null;

  const remaining = new Date(expiresAt).getTime() - Date.now();

  return Math.max(0, Math.ceil(remaining / 1000));
}

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${numberFormatter.format(minutes)}:${numberFormatter
    .format(remainingSeconds)
    .padStart(2, "۰")}`;
}

function PaymentCountdown({ expiresAt }: { expiresAt: string | null }) {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getRemainingTime(expiresAt),
  );

  useEffect(() => {
    if (!expiresAt) return;

    const updateCountdown = () => {
      setRemainingSeconds(getRemainingTime(expiresAt));
    };

    updateCountdown();

    const intervalId = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(intervalId);
  }, [expiresAt]);

  if (remainingSeconds === null) return null;

  if (remainingSeconds <= 0) {
    return (
      <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-6 text-amber-800">
        <Clock3 className="mt-1 size-4 shrink-0" />
        <span>
          مهلت پرداخت به پایان رسیده است. وضعیت سفارش در حال به‌روزرسانی است.
        </span>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
      <span className="inline-flex items-center gap-2">
        <Clock3 className="size-4" />
        فرصت باقی‌مانده برای پرداخت
      </span>

      <span className="font-bold tabular-nums" dir="ltr">
        {formatCountdown(remainingSeconds)}
      </span>
    </div>
  );
}

export function OrderCard({ order }: OrderCardProps) {
  const status = orderStatusConfig[order.status];

  const paymentInfo =
    order.paymentStatus === "FAILED" || order.paymentStatus === "REFUNDED"
      ? paymentStatusConfig[order.paymentStatus]
      : null;

  const firstItem = order.items[0];

  const totalQuantity = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <article className="rounded-2xl border border-border bg-background p-4 transition-shadow hover:shadow-sm sm:p-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <p className="break-all text-sm font-semibold text-foreground">
            سفارش {order.orderNumber}
          </p>

          <p className="text-xs text-muted-foreground">
            ثبت شده در {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium ${status.className}`}
          >
            {status.label}
          </span>

          {paymentInfo && (
            <span
              className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium ${paymentInfo.className}`}
            >
              {paymentInfo.label}
            </span>
          )}
        </div>
      </div>

      <div className="my-4 border-t border-border" />

      {/* Product and price */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
            {firstItem?.imageUrl ? (
              <Image
                src={firstItem.imageUrl}
                alt={firstItem.productTitle}
                width={64}
                height={64}
                unoptimized
                className="size-full object-contain"
              />
            ) : (
              <Package className="size-6 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-medium text-foreground">
              {firstItem?.productTitle ?? "محصول سفارش"}
            </p>

            {firstItem?.variantTitle && (
              <p className="mt-1 text-xs text-muted-foreground">
                {firstItem.variantTitle}
              </p>
            )}

            <p className="mt-1 text-xs text-muted-foreground">
              {numberFormatter.format(totalQuantity)} عدد کالا
              {order.items.length > 1 &&
                ` در ${numberFormatter.format(order.items.length)} ردیف`}
            </p>
          </div>
        </div>

        <div className="sm:text-left">
          <p className="text-xs text-muted-foreground">مبلغ سفارش</p>

          <p className="mt-1 font-bold text-foreground">
            {formatPrice(order.totalAmount)}
          </p>
        </div>
      </div>

      {/* Payment countdown */}
      {order.status === "PENDING_PAYMENT" &&
        order.paymentStatus === "PENDING" && (
          <PaymentCountdown expiresAt={order.reservationExpiresAt} />
        )}

      {/* Footer */}
      <div className="mt-4 flex justify-end border-t border-border pt-4">
        <Link
          href={`/account/orders/${order.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:opacity-70"
        >
          مشاهده جزئیات
          <ArrowLeft className="size-4" />
        </Link>
      </div>
    </article>
  );
}
