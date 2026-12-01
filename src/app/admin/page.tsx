import { Wallet, ShoppingBag, Package, Users } from "lucide-react";

import { StatCard } from "@/src/components/admin/dashboard/StatCard";
import { SalesChart } from "@/src/components/admin/dashboard/SalesChart";
import { RecentOrders } from "@/src/components/admin/dashboard/RecentOrders";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">داشبورد</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          به پنل مدیریت فروشگاه خوش آمدید. در این بخش می‌توانید وضعیت کلی
          فروشگاه را مشاهده کنید.
        </p>
      </div>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">نمای کلی فروشگاه</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="مجموع فروش"
            value="۲۴۵ میلیون تومان"
            change="+۱۲.۵٪"
            description="نسبت به ماه گذشته"
            icon={Wallet}
            trend="up"
          />

          <StatCard
            title="تعداد سفارش‌ها"
            value="۱,۲۴۰"
            change="+۸.۲٪"
            description="نسبت به ماه گذشته"
            icon={ShoppingBag}
            trend="up"
          />

          <StatCard
            title="تعداد محصولات"
            value="۳۲۰"
            change="+۴.۳٪"
            description="نسبت به ماه گذشته"
            icon={Package}
            trend="up"
          />

          <StatCard
            title="تعداد مشتریان"
            value="۸۵۰"
            change="-۲.۱٪"
            description="نسبت به ماه گذشته"
            icon={Users}
            trend="down"
          />
        </div>
      </section>

      {/* Sales Chart */}
      <SalesChart />

      {/* Recent Orders */}
      <RecentOrders />
    </div>
  );
}
