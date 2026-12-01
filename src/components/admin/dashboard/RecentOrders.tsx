import Link from "next/link";

const orders = [
  {
    id: "#ORD-1001",
    customer: "علی محمدی",
    date: "۱۴۰۵/۰۸/۰۱",
    amount: "۲۵,۰۰۰,۰۰۰ تومان",
    status: "تکمیل شده",
    statusType: "success",
  },
  {
    id: "#ORD-1002",
    customer: "سارا احمدی",
    date: "۱۴۰۵/۰۸/۰۱",
    amount: "۸,۵۰۰,۰۰۰ تومان",
    status: "در حال پردازش",
    statusType: "warning",
  },
  {
    id: "#ORD-1003",
    customer: "محمد رضایی",
    date: "۱۴۰۵/۰۷/۳۰",
    amount: "۱۲,۳۰۰,۰۰۰ تومان",
    status: "لغو شده",
    statusType: "danger",
  },
  {
    id: "#ORD-1004",
    customer: "نگار کریمی",
    date: "۱۴۰۵/۰۷/۲۹",
    amount: "۴,۷۰۰,۰۰۰ تومان",
    status: "تکمیل شده",
    statusType: "success",
  },
];

const statusStyles = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
};

export function RecentOrders() {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border p-6">
        <div>
          <h2 className="font-semibold">سفارش‌های اخیر</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            آخرین سفارش‌های ثبت‌شده در فروشگاه
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="text-sm font-medium text-foreground hover:underline"
        >
          مشاهده همه
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-right text-sm">
          <thead className="bg-surface text-muted-foreground">
            <tr>
              <th className="px-6 py-4 font-medium">شماره سفارش</th>
              <th className="px-6 py-4 font-medium">مشتری</th>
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
                  <bdi>{order.id}</bdi>
                </td>

                <td className="whitespace-nowrap px-6 py-4">
                  {order.customer}
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">
                  {order.date}
                </td>

                <td className="whitespace-nowrap px-6 py-4 font-medium">
                  {order.amount}
                </td>

                <td className="whitespace-nowrap px-6 py-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                      statusStyles[
                        order.statusType as keyof typeof statusStyles
                      ]
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
