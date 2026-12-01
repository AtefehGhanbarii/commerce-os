import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";

import type { Order } from "../types/order.types";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface OrderCardProps {
  order: Order;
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

export function OrderCard({ order }: OrderCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-background p-5 transition-shadow hover:shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">
            سفارش {order.orderNumber}
          </p>

          <p className="text-xs text-muted-foreground">
            ثبت شده در {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <OrderStatusBadge status={order.status} />
          <OrderStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="my-5 border-t border-border" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-muted">
            <Package className="size-5 text-muted-foreground" />
          </div>

          <div>
            <p className="text-sm font-medium text-foreground">
              {numberFormatter.format(order.items.length)} قلم کالا
            </p>

            <p className="mt-1 text-xs text-muted-foreground">مبلغ سفارش</p>
          </div>
        </div>

        <div className="text-left">
          <p className="font-bold text-foreground">
            {formatPrice(order.totalAmount)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex justify-end border-t border-border pt-4">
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
