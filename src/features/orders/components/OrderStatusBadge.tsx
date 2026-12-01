import type { OrderStatus, PaymentStatus } from "../types/order.types";

type OrderStatusBadgeProps = {
  status: OrderStatus | PaymentStatus;
};

const statusConfig: Record<
  OrderStatus | PaymentStatus,
  { label: string; className: string }
> = {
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
    label: "تحویل داده شده",
    className: "bg-emerald-50 text-emerald-700",
  },
  CANCELLED: {
    label: "لغو شده",
    className: "bg-red-50 text-red-700",
  },
  PENDING: {
    label: "در انتظار پرداخت",
    className: "bg-amber-50 text-amber-700",
  },
  SUCCESS: {
    label: "پرداخت موفق",
    className: "bg-emerald-50 text-emerald-700",
  },
  FAILED: {
    label: "پرداخت ناموفق",
    className: "bg-red-50 text-red-700",
  },
  REFUNDED: {
    label: "مبلغ مسترد شده",
    className: "bg-gray-100 text-gray-700",
  },
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
