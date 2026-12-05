import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";

import type { OrderStatus } from "@/src/features/orders/types/order.types";
import type { AdminDashboardRecentOrder } from "@/src/features/admin-dashboard/types/admin-dashboard.types";

interface RecentOrdersProps {
  orders: AdminDashboardRecentOrder[];
}

const numberFormatter = new Intl.NumberFormat("fa-IR");

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "در انتظار پرداخت",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
};

const statusStyles: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-warning/10 text-warning",
  CONFIRMED: "bg-info/10 text-info",
  PROCESSING: "bg-info/10 text-info",
  SHIPPED: "bg-primary/10 text-primary",
  DELIVERED: "bg-success/10 text-success",
  CANCELLED: "bg-danger/10 text-danger",
};

function formatPrice(price: number) {
  return `${numberFormatter.format(price)} تومان`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between gap-3 border-b border-border p-6">
        <div>
          <h2 className="font-semibold">سفارش‌های اخیر</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            آخرین سفارش‌های ثبت‌شده در فروشگاه
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-foreground hover:underline"
        >
          مشاهده همه
          <ArrowUpLeft size={15} />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="px-6 py-14 text-center text-sm text-muted-foreground">
          هنوز سفارشی در فروشگاه ثبت نشده است.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-right text-sm">
            <thead className="bg-surface text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">شماره سفارش</th>
                <th className="px-6 py-4 font-medium">گیرنده</th>
                <th className="px-6 py-4 font-medium">تاریخ</th>
                <th className="px-6 py-4 font-medium">مبلغ</th>
                <th className="px-6 py-4 font-medium">وضعیت</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-border transition hover:bg-surface"
                >
                  <td className="whitespace-nowrap px-6 py-4 font-medium">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="hover:text-primary hover:underline"
                    >
                      <bdi>{order.orderNumber}</bdi>
                    </Link>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    {order.recipientName}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 font-medium">
                    {formatPrice(order.totalAmount)}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[order.status]}`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
