"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  RefreshCw,
  Truck,
  UserRound,
} from "lucide-react";

import { useAdminOrder } from "../../hooks/useOrders";
import { useUpdateOrderStatus } from "../../hooks/useOrderMutations";

import type {
  Order,
  OrderPayment,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
} from "../../types/order.types";

type AdminActionStatus = "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

const numberFormatter = new Intl.NumberFormat("fa-IR");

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

const PAYMENT_PROVIDER_LABELS: Record<PaymentProvider, string> = {
  MOCK: "درگاه آزمایشی",
  ZARINPAL: "زرین‌پال",
  ZIBAL: "زیبال",
  IDPAY: "آیدی‌پی",
  MELLAT: "بانک ملت",
  SAMAN: "بانک سامان",
  SADAD: "سداد",
  PASARGAD: "بانک پاسارگاد",
  PARSIAN: "بانک پارسیان",
  IRANKISH: "ایران‌کیش",
  MANUAL: "پرداخت دستی",
};

const ACTION_STATUS_LABELS: Record<AdminActionStatus, string> = {
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو سفارش",
};

function formatPrice(price: number) {
  return `${numberFormatter.format(price)} تومان`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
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

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2">
        <span className="text-muted-foreground">{icon}</span>
        <h2 className="font-bold text-foreground">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function getAvailableActions(order: Order): AdminActionStatus[] {
  if (order.status === "PENDING_PAYMENT" && order.paymentStatus === "PENDING") {
    return ["CANCELLED"];
  }

  if (order.status === "CONFIRMED") return ["PROCESSING"];
  if (order.status === "PROCESSING") return ["SHIPPED"];
  if (order.status === "SHIPPED") return ["DELIVERED"];

  return [];
}

function PaymentCard({ payment }: { payment: OrderPayment }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-foreground">
            {PAYMENT_PROVIDER_LABELS[payment.provider]}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            پرداخت شماره {numberFormatter.format(payment.id)}
          </p>
        </div>
        <StatusBadge
          label={PAYMENT_STATUS_LABELS[payment.status]}
          className={PAYMENT_STATUS_STYLES[payment.status]}
        />
      </div>

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">مبلغ</p>
          <p className="mt-1 font-semibold">{formatPrice(payment.amount)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">تاریخ ایجاد</p>
          <p className="mt-1">{formatDate(payment.createdAt)}</p>
        </div>
        {payment.transactionId && (
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">شناسه تراکنش</p>
            <p className="mt-1 break-all font-mono text-xs" dir="ltr">
              {payment.transactionId}
            </p>
          </div>
        )}
        {payment.authority && (
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">شناسه مرجع درگاه</p>
            <p className="mt-1 break-all font-mono text-xs" dir="ltr">
              {payment.authority}
            </p>
          </div>
        )}
        {payment.paidAt && (
          <div>
            <p className="text-xs text-muted-foreground">تاریخ پرداخت</p>
            <p className="mt-1">{formatDate(payment.paidAt)}</p>
          </div>
        )}
        {payment.failedAt && (
          <div>
            <p className="text-xs text-muted-foreground">تاریخ ناموفق بودن</p>
            <p className="mt-1">{formatDate(payment.failedAt)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminOrderDetailsPage({ orderId }: { orderId: number }) {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useAdminOrder(orderId);
  const updateMutation = useUpdateOrderStatus();

  const [nextStatus, setNextStatus] = useState<AdminActionStatus | "">("");
  const [trackingCode, setTrackingCode] = useState("");
  const [adminNote, setAdminNote] = useState("");

  const order = data?.data;
  const availableActions = order ? getAvailableActions(order) : [];
  const selectedStatus = availableActions.includes(nextStatus as AdminActionStatus)
    ? nextStatus
    : (availableActions[0] ?? "");

  const handleStatusUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStatus) return;

    updateMutation.mutate({
      id: orderId,
      data: {
        status: selectedStatus,
        ...(selectedStatus === "SHIPPED"
          ? { trackingCode: trackingCode.trim() }
          : {}),
        ...(adminNote.trim() ? { adminNote: adminNote.trim() } : {}),
      },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-28 animate-pulse rounded-2xl bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl bg-surface" />
        <div className="h-48 animate-pulse rounded-2xl bg-surface" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="rounded-2xl border border-border bg-background px-5 py-16 text-center">
        <p className="text-sm font-medium text-danger">
          دریافت جزئیات سفارش با خطا مواجه شد.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "لطفاً دوباره تلاش کنید."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          تلاش مجدد
        </button>
        <div className="mt-5">
          <Link
            href="/admin/orders"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            بازگشت به سفارش‌ها
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link
            href="/admin/orders"
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowRight size={16} />
            بازگشت به سفارش‌ها
          </Link>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            جزئیات سفارش
          </h1>
          <p className="mt-2 text-sm text-muted-foreground" dir="ltr">
            {order.orderNumber}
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

      <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs text-muted-foreground">شماره سفارش</p>
            <p className="mt-2 break-all text-lg font-bold" dir="ltr">
              {order.orderNumber}
            </p>
            <p className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays size={14} />
              {formatDate(order.createdAt)}
            </p>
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
        </div>

        <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">تعداد اقلام</p>
            <p className="mt-1 font-semibold">
              {numberFormatter.format(
                order.items.reduce((sum, item) => sum + item.quantity, 0),
              )} کالا
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">مبلغ نهایی</p>
            <p className="mt-1 font-bold">{formatPrice(order.totalAmount)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">آخرین بروزرسانی</p>
            <p className="mt-1 font-medium">{formatDate(order.updatedAt)}</p>
          </div>
        </div>

        {order.reservationExpiresAt && order.status === "PENDING_PAYMENT" && (
          <div className="mt-5 rounded-xl border border-warning/20 bg-warning/10 p-4 text-sm text-warning">
            مهلت رزرو موجودی: {formatDate(order.reservationExpiresAt)}
          </div>
        )}
        {order.cancelReason && (
          <div className="mt-5 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger">
            <p className="font-semibold">علت لغو سفارش</p>
            <p className="mt-1 whitespace-pre-wrap">{order.cancelReason}</p>
          </div>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="اطلاعات مشتری" icon={<UserRound size={19} />}>
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">نام مشتری</span>
              <span className="font-medium">{order.user?.name ?? order.recipientName}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">ایمیل</span>
              <span className="font-medium" dir="ltr">
                {order.user?.email ?? "—"}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">شناسه کاربر</span>
              <span className="font-medium">{numberFormatter.format(order.user?.id ?? order.userId)}</span>
            </div>
          </div>
        </Section>

        <Section title="اطلاعات گیرنده و ارسال" icon={<MapPin size={19} />}>
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">تحویل‌گیرنده</span>
              <span className="font-medium">{order.recipientName}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">شماره تماس</span>
              <span className="font-medium" dir="ltr">{order.phone}</span>
            </div>
            <p className="leading-7">
              {order.province}، {order.city}، {order.shippingAddress}
              {order.plaque && `، پلاک ${order.plaque}`}
              {order.unit && `، واحد ${order.unit}`}
            </p>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">کد پستی</span>
              <span className="font-medium" dir="ltr">{order.postalCode}</span>
            </div>
            {order.shippingMethod && (
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted-foreground">روش ارسال</span>
                <span className="font-medium">{order.shippingMethod}</span>
              </div>
            )}
            {order.trackingCode && (
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted-foreground">کد رهگیری</span>
                <span className="font-mono font-semibold" dir="ltr">{order.trackingCode}</span>
              </div>
            )}
          </div>
        </Section>
      </div>

      <Section title="اقلام سفارش" icon={<Package size={19} />}>
        <div className="divide-y divide-border">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 py-5 first:pt-0 last:pb-0">
              <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productTitle}
                    fill
                    sizes="80px"
                    className="object-contain"
                  />
                ) : (
                  <Package size={28} className="text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold">{item.productTitle}</p>
                {item.variantTitle && (
                  <p className="mt-1 text-xs text-muted-foreground">{item.variantTitle}</p>
                )}
                {item.optionsSnapshot?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.optionsSnapshot.map((option, index) => (
                      <span key={`${option.option}-${index}`} className="rounded-lg bg-surface px-2 py-1 text-xs text-muted-foreground">
                        {option.option}: {option.value}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-2 text-xs text-muted-foreground" dir="ltr">SKU: {item.sku}</p>
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">تعداد: {numberFormatter.format(item.quantity)}</span>
                  <span className="font-bold">{formatPrice(item.totalPrice)}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">قیمت واحد: {formatPrice(item.unitPrice)}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="خلاصه مالی سفارش" icon={<CreditCard size={19} />}>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">مبلغ کالاها</span>
              <span className="font-medium">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">تخفیف</span>
              <span className="font-medium">{formatPrice(order.discountAmount)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">هزینه ارسال</span>
              <span className="font-medium">{formatPrice(order.shippingCost)}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-4">
              <span className="font-semibold">مبلغ نهایی</span>
              <span className="font-bold">{formatPrice(order.totalAmount)}</span>
            </div>
            {order.paidAt && (
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">تاریخ پرداخت</span>
                <span>{formatDate(order.paidAt)}</span>
              </div>
            )}
          </div>
        </Section>

        <Section title="تاریخچه پرداخت" icon={<CreditCard size={19} />}>
          {order.payments?.length ? (
            <div className="space-y-3">
              {order.payments.map((payment) => (
                <PaymentCard key={payment.id} payment={payment} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-surface p-4 text-sm text-muted-foreground">
              هنوز رکوردی برای پرداخت این سفارش ثبت نشده است.
            </p>
          )}
        </Section>
      </div>

      {(order.customerNote || order.adminNote) && (
        <Section title="یادداشت‌ها" icon={<Truck size={19} />}>
          <div className="space-y-4 text-sm">
            {order.customerNote && (
              <div>
                <p className="font-semibold">یادداشت مشتری</p>
                <p className="mt-2 whitespace-pre-wrap leading-7 text-muted-foreground">{order.customerNote}</p>
              </div>
            )}
            {order.adminNote && (
              <div className={order.customerNote ? "border-t border-border pt-4" : ""}>
                <p className="font-semibold">یادداشت مدیر</p>
                <p className="mt-2 whitespace-pre-wrap leading-7 text-muted-foreground">{order.adminNote}</p>
              </div>
            )}
          </div>
        </Section>
      )}

      <Section title="مدیریت وضعیت سفارش" icon={<Truck size={19} />}>
        {availableActions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            در وضعیت فعلی، عملیات تغییر وضعیت دیگری برای این سفارش تعریف نشده است.
          </p>
        ) : (
          <form onSubmit={handleStatusUpdate} className="space-y-4">
            <div>
              <label htmlFor="next-order-status" className="mb-2 block text-sm font-medium">
                وضعیت جدید
              </label>
              <select
                id="next-order-status"
                value={selectedStatus}
                onChange={(event) => {
                  setNextStatus(event.target.value as AdminActionStatus);
                  updateMutation.reset();
                }}
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              >
                {availableActions.map((action) => (
                  <option key={action} value={action}>{ACTION_STATUS_LABELS[action]}</option>
                ))}
              </select>
            </div>

            {selectedStatus === "SHIPPED" && (
              <div>
                <label htmlFor="tracking-code" className="mb-2 block text-sm font-medium">
                  کد رهگیری مرسوله
                </label>
                <input
                  id="tracking-code"
                  value={trackingCode}
                  onChange={(event) => setTrackingCode(event.target.value)}
                  required
                  maxLength={100}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
                  placeholder="کد رهگیری را وارد کنید"
                  dir="ltr"
                />
              </div>
            )}

            <div>
              <label htmlFor="admin-note" className="mb-2 block text-sm font-medium">
                یادداشت مدیر <span className="font-normal text-muted-foreground">(اختیاری)</span>
              </label>
              <textarea
                id="admin-note"
                value={adminNote}
                onChange={(event) => setAdminNote(event.target.value)}
                maxLength={2000}
                rows={3}
                className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                placeholder="توضیحات داخلی درباره این تغییر..."
              />
            </div>

            {updateMutation.isError && (
              <p className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
                {updateMutation.error instanceof Error
                  ? updateMutation.error.message
                  : "تغییر وضعیت سفارش ناموفق بود."}
              </p>
            )}
            {updateMutation.isSuccess && (
              <p className="flex items-center gap-2 rounded-xl bg-success/10 p-3 text-sm text-success">
                <CheckCircle2 size={17} /> وضعیت سفارش با موفقیت به‌روزرسانی شد.
              </p>
            )}

            <button
              type="submit"
              disabled={updateMutation.isPending || !selectedStatus || (selectedStatus === "SHIPPED" && !trackingCode.trim())}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updateMutation.isPending ? "در حال ثبت..." : "ثبت تغییرات"}
            </button>
            {selectedStatus === "CANCELLED" && (
              <p className="text-xs text-muted-foreground">
                لغو از این مسیر فقط برای سفارش‌های در انتظار پرداخت و پرداخت‌نشده مجاز است.
              </p>
            )}
          </form>
        )}
      </Section>
    </div>
  );
}
