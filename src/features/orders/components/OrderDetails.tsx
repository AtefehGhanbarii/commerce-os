"use client";

import Image from "next/image";
import Link from "next/link";
import { OrderTimeline } from "./OrderTimeline";
import { ArrowRight, MapPin, Package, RefreshCw, Truck } from "lucide-react";

import { useOrder } from "../hooks/useOrders";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface OrderDetailsProps {
  orderId: number;
}

const numberFormatter = new Intl.NumberFormat("fa-IR");

function formatPrice(price: number) {
  return `${numberFormatter.format(price)} تومان`;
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

export function OrderDetails({ orderId }: OrderDetailsProps) {
  const { data, isLoading, isError, refetch, isFetching } = useOrder(orderId);

  const order = data?.data;

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-28 animate-pulse rounded-2xl bg-muted/50" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted/50" />
        <div className="h-48 animate-pulse rounded-2xl bg-muted/50" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="rounded-2xl border border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">
          دریافت اطلاعات سفارش با خطا مواجه شد.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary disabled:opacity-50"
        >
          <RefreshCw className="size-4" />
          تلاش مجدد
        </button>

        <div className="mt-5">
          <Link
            href="/account/orders"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            بازگشت به سفارش‌ها
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <OrderTimeline status={order.status} />
      {/* اطلاعات اصلی سفارش */}
      <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">شماره سفارش</p>

            <h2 className="mt-2 break-all text-lg font-bold text-foreground">
              {order.orderNumber}
            </h2>

            <p className="mt-2 text-xs text-muted-foreground">
              ثبت شده در {formatDate(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.status} />
            <OrderStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">تعداد اقلام</p>
            <p className="mt-1 font-semibold text-foreground">
              {numberFormatter.format(order.items.length)} قلم کالا
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">مبلغ نهایی سفارش</p>
            <p className="mt-1 font-bold text-foreground">
              {formatPrice(order.totalAmount)}
            </p>
          </div>
        </div>

        {order.status === "PENDING_PAYMENT" && order.reservationExpiresAt && (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            <p className="font-medium">
              موجودی کالاهای این سفارش موقتاً رزرو شده است.
            </p>
            <p className="mt-1 text-xs">
              مهلت رزرو تا {formatDate(order.reservationExpiresAt)}
            </p>
          </div>
        )}

        {order.status === "CANCELLED" && order.cancelReason && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <p className="font-medium">علت لغو سفارش</p>
            <p className="mt-1">{order.cancelReason}</p>
          </div>
        )}
      </section>

      {/* اقلام سفارش */}
      <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <Package className="size-5 text-muted-foreground" />
          <h2 className="font-bold text-foreground">کالاهای سفارش</h2>
        </div>

        <div className="divide-y divide-border">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 py-5 first:pt-0 last:pb-0">
              <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productTitle}
                    fill
                    sizes="80px"
                    className="object-contain"
                  />
                ) : (
                  <Package className="size-7 text-muted-foreground" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold text-foreground">
                  {item.productTitle}
                </p>

                {item.variantTitle && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.variantTitle}
                  </p>
                )}

                {item.optionsSnapshot.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.optionsSnapshot.map((option, index) => (
                      <span
                        key={`${option.option}-${index}`}
                        className="rounded-lg bg-muted px-2 py-1 text-xs text-muted-foreground"
                      >
                        {option.option}: {option.value}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-2 text-xs text-muted-foreground">
                  کد محصول: {item.sku}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground">
                    تعداد: {numberFormatter.format(item.quantity)}
                  </p>

                  <p className="text-sm font-bold text-foreground">
                    {formatPrice(item.totalPrice)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* آدرس گیرنده */}
      <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <MapPin className="size-5 text-muted-foreground" />
          <h2 className="font-bold text-foreground">
            اطلاعات گیرنده و آدرس ارسال
          </h2>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap gap-2">
            <span className="text-muted-foreground">تحویل‌گیرنده:</span>
            <span className="font-medium text-foreground">
              {order.recipientName}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-muted-foreground">شماره تماس:</span>
            <span className="font-medium text-foreground" dir="ltr">
              {order.phone}
            </span>
          </div>

          <p className="leading-7 text-foreground">
            {order.province}، {order.city}، {order.shippingAddress}
            {order.plaque && `، پلاک ${order.plaque}`}
            {order.unit && `، واحد ${order.unit}`}
          </p>

          <div className="flex flex-wrap gap-2">
            <span className="text-muted-foreground">کد پستی:</span>
            <span className="font-medium text-foreground" dir="ltr">
              {order.postalCode}
            </span>
          </div>
        </div>
      </section>

      {/* خلاصه مبالغ */}
      <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <h2 className="mb-5 font-bold text-foreground">خلاصه پرداخت</h2>

        <div className="space-y-4 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">مبلغ کالاها</span>
            <span className="font-medium text-foreground">
              {formatPrice(order.subtotal)}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">تخفیف</span>
            <span className="font-medium text-foreground">
              {formatPrice(order.discountAmount)}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">هزینه ارسال</span>
            <span className="font-medium text-foreground">
              {formatPrice(order.shippingCost)}
            </span>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex justify-between gap-3">
              <span className="font-semibold text-foreground">مبلغ نهایی</span>
              <span className="font-bold text-foreground">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* کد رهگیری و یادداشت */}
      {(order.trackingCode || order.customerNote) && (
        <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
          {order.trackingCode && (
            <div>
              <div className="flex items-center gap-2">
                <Truck className="size-5 text-muted-foreground" />
                <h2 className="font-bold text-foreground">اطلاعات ارسال</h2>
              </div>

              <p className="mt-3 text-sm text-muted-foreground">
                کد رهگیری:{" "}
                <span className="font-semibold text-foreground" dir="ltr">
                  {order.trackingCode}
                </span>
              </p>
            </div>
          )}

          {order.customerNote && (
            <div
              className={
                order.trackingCode ? "mt-5 border-t border-border pt-5" : ""
              }
            >
              <p className="text-sm font-semibold text-foreground">
                یادداشت شما
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                {order.customerNote}
              </p>
            </div>
          )}
        </section>
      )}

      <div>
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowRight className="size-4" />
          بازگشت به سفارش‌ها
        </Link>
      </div>
    </div>
  );
}
