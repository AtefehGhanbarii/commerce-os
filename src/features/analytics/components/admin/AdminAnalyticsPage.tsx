"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CalendarDays,
  Download,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ColumnDef } from "@tanstack/react-table";

import {
  DataTable,
  dataTableFeatures,
} from "@/src/components/ui/table/DataTable";

import { useAnalytics } from "../../hooks/useAnalytics";

import type {
  AnalyticsGranularity,
  AnalyticsParams,
  AnalyticsStatusItem,
  TopCustomer,
  TopProduct,
} from "../../types/analytics.types";

type DateRange = {
  from: string;
  to: string;
};

const BUSINESS_TIME_ZONE = "Asia/Tehran";

const chartColors = [
  "var(--color-primary)",
  "var(--color-success)",
  "var(--color-danger)",
  "var(--color-muted-foreground)",
  "#A78BFA",
];

const orderStatusLabels: Record<string, string> = {
  PENDING: "در انتظار پرداخت",
  CONFIRMED: "تأیید شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
  RETURNED: "مرجوع شده",
};

const paymentStatusLabels: Record<string, string> = {
  PENDING: "در انتظار پرداخت",
  SUCCESS: "پرداخت موفق",
  FAILED: "پرداخت ناموفق",
  CANCELLED: "لغو شده",
  REFUNDED: "بازپرداخت شده",
};

/* -------------------------------------------------------------------------- */
/* Date helpers                                                               */
/* -------------------------------------------------------------------------- */

function getTehranDateString(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: BUSINESS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getDateRange(days: number): DateRange {
  const to = getTehranDateString();
  const fromDate = new Date(`${to}T00:00:00.000Z`);

  fromDate.setUTCDate(fromDate.getUTCDate() - days + 1);

  return {
    from: fromDate.toISOString().slice(0, 10),
    to,
  };
}

function getCurrentMonthRange(): DateRange {
  const today = getTehranDateString();
  const [year, month] = today.split("-");

  return {
    from: `${year}-${month}-01`,
    to: today,
  };
}

function formatDateLabel(period: string): string {
  const dateString = period.length === 7 ? `${period}-01` : period;

  const date = new Date(`${dateString}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return period;
  }

  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "UTC",
    month: "short",
    day: period.length === 7 ? undefined : "numeric",
  }).format(date);
}

/* -------------------------------------------------------------------------- */
/* Format helpers                                                             */
/* -------------------------------------------------------------------------- */

function formatPrice(value: number): string {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

function formatCompactPrice(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toLocaleString("fa-IR", {
      maximumFractionDigits: 1,
    })} میلیارد`;
  }

  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString("fa-IR", {
      maximumFractionDigits: 1,
    })} میلیون`;
  }

  return value.toLocaleString("fa-IR");
}

function getStatusLabel(status: string, type: "order" | "payment"): string {
  const labels = type === "order" ? orderStatusLabels : paymentStatusLabels;

  return labels[status] ?? status;
}

function prepareStatusData(items: AnalyticsStatusItem[]) {
  return items.map((item) => ({
    ...item,
    label: item.status,
  }));
}

/* -------------------------------------------------------------------------- */
/* CSV                                                                        */
/* -------------------------------------------------------------------------- */

function downloadCSV(
  filename: string,
  headers: string[],
  rows: (string | number)[][],
): void {
  const escapeCSV = (value: string | number): string => {
    const text = String(value).replace(/"/g, '""');
    return `"${text}"`;
  };

  const content = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + content], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

/* -------------------------------------------------------------------------- */
/* UI components                                                              */
/* -------------------------------------------------------------------------- */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconClassName: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>

          <p className="mt-3 break-words text-xl font-bold tabular-nums sm:text-2xl">
            {value}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-background p-4 sm:p-5">
      <div className="mb-5">
        <h2 className="font-semibold">{title}</h2>

        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>

      {children}
    </section>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
      داده‌ای برای نمایش وجود ندارد.
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main page                                                                  */
/* -------------------------------------------------------------------------- */

export function AdminAnalyticsPage() {
  const initialRange = useMemo(() => getDateRange(30), []);

  const [activePreset, setActivePreset] = useState("30days");

  const [dateRange, setDateRange] = useState<DateRange>(initialRange);

  const [customRange, setCustomRange] = useState<DateRange>(initialRange);

  const [granularity, setGranularity] = useState<AnalyticsGranularity>("day");

  const params: AnalyticsParams = {
    from: dateRange.from,
    to: dateRange.to,
    granularity,
  };

  const {
    data: response,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useAnalytics(params);

  const analytics = response?.data;

  const orderChartData = useMemo(
    () => prepareStatusData(analytics?.orderStatuses ?? []),
    [analytics?.orderStatuses],
  );

  const paymentChartData = useMemo(
    () => prepareStatusData(analytics?.paymentStatuses ?? []),
    [analytics?.paymentStatuses],
  );

  /* ---------------------------------------------------------------------- */
  /* Table columns                                                           */
  /* ---------------------------------------------------------------------- */

  const productColumns: ColumnDef<typeof dataTableFeatures, TopProduct>[] = [
    {
      accessorKey: "title",
      header: "نام محصول",
      cell: ({ row }) => (
        <span className="block min-w-[180px] font-medium">
          {row.original.title}
        </span>
      ),
    },
    {
      accessorKey: "quantitySold",
      header: "تعداد فروش",
      cell: ({ row }) => (
        <span className="tabular-nums">
          {row.original.quantitySold.toLocaleString("fa-IR")}
        </span>
      ),
    },
    {
      accessorKey: "salesAmount",
      header: "مبلغ فروش",
      cell: ({ row }) => (
        <span className="whitespace-nowrap font-medium">
          {formatPrice(row.original.salesAmount)}
        </span>
      ),
    },
  ];

  const customerColumns: ColumnDef<typeof dataTableFeatures, TopCustomer>[] = [
    {
      accessorKey: "name",
      header: "مشتری",
      cell: ({ row }) => (
        <div className="min-w-[180px]">
          <Link
            href={`/admin/customers/${row.original.id}`}
            className="font-medium transition hover:text-primary hover:underline"
          >
            {row.original.name}
          </Link>

          <p dir="ltr" className="mt-1 text-xs text-muted-foreground">
            {row.original.email}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "ordersCount",
      header: "تعداد سفارش",
      cell: ({ row }) => (
        <span className="tabular-nums">
          {row.original.ordersCount.toLocaleString("fa-IR")}
        </span>
      ),
    },
    {
      accessorKey: "salesAmount",
      header: "مجموع خرید موفق",
      cell: ({ row }) => (
        <span className="whitespace-nowrap font-medium">
          {formatPrice(row.original.salesAmount)}
        </span>
      ),
    },
  ];

  /* ---------------------------------------------------------------------- */
  /* Date filters                                                            */
  /* ---------------------------------------------------------------------- */

  function applyPreset(preset: string) {
    let range: DateRange;

    switch (preset) {
      case "today":
        range = getDateRange(1);
        break;

      case "7days":
        range = getDateRange(7);
        break;

      case "month":
        range = getCurrentMonthRange();
        break;

      default:
        range = getDateRange(30);
        break;
    }

    setActivePreset(preset);
    setDateRange(range);
    setCustomRange(range);
  }

  function applyCustomRange() {
    if (!customRange.from || !customRange.to) {
      return;
    }

    if (customRange.from > customRange.to) {
      return;
    }

    setActivePreset("custom");
    setDateRange(customRange);
  }

  /* ---------------------------------------------------------------------- */
  /* CSV exports                                                             */
  /* ---------------------------------------------------------------------- */

  function exportProducts() {
    if (!analytics?.topProducts.length) {
      return;
    }

    downloadCSV(
      "top-products.csv",
      ["نام محصول", "تعداد فروش", "مبلغ فروش"],
      analytics.topProducts.map((item) => [
        item.title,
        item.quantitySold,
        item.salesAmount,
      ]),
    );
  }

  function exportCustomers() {
    if (!analytics?.topCustomers.length) {
      return;
    }

    downloadCSV(
      "top-customers.csv",
      ["نام مشتری", "ایمیل", "تعداد سفارش", "مجموع خرید موفق"],
      analytics.topCustomers.map((item) => [
        item.name,
        item.email,
        item.ordersCount,
        item.salesAmount,
      ]),
    );
  }

  function exportSales() {
    if (!analytics?.salesTrend.length) {
      return;
    }

    downloadCSV(
      "sales-report.csv",
      ["بازه زمانی", "مبلغ فروش", "تعداد سفارش"],
      analytics.salesTrend.map((item) => [
        item.period,
        item.salesAmount,
        item.orderCount,
      ]),
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Render                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            گزارش‌ها و تحلیل‌ها
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            عملکرد فروشگاه، روند فروش و رفتار خرید مشتریان را بررسی کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition hover:bg-surface disabled:opacity-50"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          بروزرسانی اطلاعات
        </button>
      </div>

      {/* Date filters */}

      <section className="space-y-4 rounded-2xl border border-border bg-background p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <CalendarDays size={18} className="text-muted-foreground" />

          <h2 className="font-semibold">بازه گزارش</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "today", label: "امروز" },
            { id: "7days", label: "۷ روز اخیر" },
            { id: "30days", label: "۳۰ روز اخیر" },
            { id: "month", label: "ماه جاری" },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className={`rounded-xl border px-4 py-2 text-sm transition ${
                activePreset === preset.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-surface"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="space-y-2">
            <span className="text-xs text-muted-foreground">از تاریخ</span>

            <input
              type="date"
              value={customRange.from}
              max={customRange.to}
              onChange={(event) =>
                setCustomRange((current) => ({
                  ...current,
                  from: event.target.value,
                }))
              }
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />
          </label>

          <label className="space-y-2">
            <span className="text-xs text-muted-foreground">تا تاریخ</span>

            <input
              type="date"
              value={customRange.to}
              min={customRange.from}
              max={getTehranDateString()}
              onChange={(event) =>
                setCustomRange((current) => ({
                  ...current,
                  to: event.target.value,
                }))
              }
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />
          </label>

          <button
            type="button"
            onClick={applyCustomRange}
            disabled={
              !customRange.from ||
              !customRange.to ||
              customRange.from > customRange.to ||
              customRange.to > getTehranDateString()
            }
            className="h-11 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            اعمال بازه
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            بازه انتخاب‌شده: {dateRange.from} تا {dateRange.to}
          </p>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              نمایش بر اساس:
            </span>

            <select
              value={granularity}
              onChange={(event) =>
                setGranularity(event.target.value as AnalyticsGranularity)
              }
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            >
              <option value="day">روزانه</option>
              <option value="month">ماهانه</option>
            </select>
          </div>
        </div>
      </section>

      {/* Loading */}

      {isPending && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-surface"
            />
          ))}
        </div>
      )}

      {/* Error */}

      {isError && (
        <div className="rounded-2xl border border-danger/30 bg-danger/10 p-6 text-center">
          <p className="font-medium text-danger">
            دریافت گزارش‌ها با خطا مواجه شد.
          </p>

          <p className="mt-2 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "لطفاً دوباره تلاش کنید."}
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Analytics */}

      {analytics && !isPending && (
        <>
          {/* KPI cards */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="مجموع فروش موفق"
              value={formatPrice(analytics.summary.salesAmount)}
              description="مجموع پرداخت‌های موفق در بازه انتخابی"
              icon={Wallet}
              iconClassName="bg-success/10 text-success"
            />

            <StatCard
              title="کل سفارش‌ها"
              value={analytics.summary.totalOrders.toLocaleString("fa-IR")}
              description="تعداد سفارش‌های ثبت‌شده"
              icon={ShoppingBag}
              iconClassName="bg-primary/10 text-primary"
            />

            <StatCard
              title="میانگین مبلغ سفارش موفق"
              value={formatPrice(analytics.summary.averageOrderValue)}
              description="میانگین مبلغ سفارش‌های پرداخت‌شده"
              icon={TrendingUp}
              iconClassName="bg-success/10 text-success"
            />

            <StatCard
              title="مشتریان جدید"
              value={analytics.summary.newCustomers.toLocaleString("fa-IR")}
              description="تعداد مشتریان جدید در بازه انتخابی"
              icon={Users}
              iconClassName="bg-primary/10 text-primary"
            />

            <StatCard
              title="سفارش‌های پرداخت‌شده"
              value={analytics.summary.paidOrders.toLocaleString("fa-IR")}
              description="تعداد سفارش‌های دارای پرداخت موفق"
              icon={Package}
              iconClassName="bg-success/10 text-success"
            />

            <StatCard
              title="نرخ موفقیت پرداخت"
              value={`${analytics.summary.paymentSuccessRate.toLocaleString("fa-IR")}%`}
              description="نسبت پرداخت‌های موفق به کل سفارش‌ها"
              icon={Activity}
              iconClassName="bg-primary/10 text-primary"
            />
          </div>

          {/* Sales trend */}

          <ChartCard
            title="روند فروش"
            description="مبلغ فروش موفق و تعداد سفارش‌ها در بازه انتخابی"
          >
            {analytics.salesTrend.length > 0 ? (
              <>
                <div className="mb-4 flex justify-end">
                  <button
                    type="button"
                    onClick={exportSales}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs transition hover:bg-surface"
                  >
                    <Download size={14} />
                    خروجی CSV
                  </button>
                </div>

                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={analytics.salesTrend}
                      margin={{
                        top: 10,
                        right: 12,
                        left: 12,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        stroke="var(--color-border)"
                        strokeDasharray="4 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="period"
                        tickFormatter={formatDateLabel}
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={20}
                      />

                      <YAxis
                        yAxisId="sales"
                        orientation="right"
                        tickFormatter={formatCompactPrice}
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={65}
                      />

                      <YAxis
                        yAxisId="orders"
                        orientation="left"
                        allowDecimals={false}
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={35}
                      />

                      <Tooltip
                        labelFormatter={(label) =>
                          formatDateLabel(String(label))
                        }
                        formatter={(value, name) => [
                          name === "مبلغ فروش"
                            ? formatPrice(Number(value))
                            : Number(value).toLocaleString("fa-IR"),
                          name,
                        ]}
                        contentStyle={{
                          direction: "rtl",
                          borderRadius: 12,
                          border: "1px solid var(--color-border)",
                          background: "var(--color-background)",
                          fontSize: 12,
                        }}
                      />

                      <Legend
                        wrapperStyle={{
                          fontSize: 12,
                          paddingTop: 12,
                        }}
                      />

                      <Line
                        yAxisId="sales"
                        type="monotone"
                        dataKey="salesAmount"
                        name="مبلغ فروش"
                        stroke="var(--color-primary)"
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />

                      <Line
                        yAxisId="orders"
                        type="monotone"
                        dataKey="orderCount"
                        name="تعداد سفارش"
                        stroke="var(--color-success)"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          {/* Status charts */}

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="وضعیت سفارش‌ها"
              description="توزیع سفارش‌ها بر اساس وضعیت فعلی"
            >
              {orderChartData.length > 0 ? (
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={orderChartData}
                        dataKey="count"
                        nameKey="label"
                        cx="50%"
                        cy="45%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={3}
                      >
                        {orderChartData.map((item, index) => (
                          <Cell
                            key={item.status}
                            fill={chartColors[index % chartColors.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value, _name, item) => [
                          Number(value).toLocaleString("fa-IR"),
                          getStatusLabel(String(item.payload.status), "order"),
                        ]}
                        contentStyle={{
                          direction: "rtl",
                          borderRadius: 12,
                          border: "1px solid var(--color-border)",
                          background: "var(--color-background)",
                          fontSize: 12,
                        }}
                      />

                      <Legend
                        verticalAlign="bottom"
                        formatter={(value) =>
                          getStatusLabel(String(value), "order")
                        }
                        wrapperStyle={{ fontSize: 11 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>

            <ChartCard
              title="وضعیت پرداخت‌ها"
              description="توزیع سفارش‌ها بر اساس وضعیت پرداخت"
            >
              {paymentChartData.length > 0 ? (
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentChartData}
                        dataKey="count"
                        nameKey="label"
                        cx="50%"
                        cy="45%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={3}
                      >
                        {paymentChartData.map((item, index) => (
                          <Cell
                            key={item.status}
                            fill={chartColors[index % chartColors.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value, _name, item) => [
                          Number(value).toLocaleString("fa-IR"),
                          getStatusLabel(
                            String(item.payload.status),
                            "payment",
                          ),
                        ]}
                        contentStyle={{
                          direction: "rtl",
                          borderRadius: 12,
                          border: "1px solid var(--color-border)",
                          background: "var(--color-background)",
                          fontSize: 12,
                        }}
                      />

                      <Legend
                        verticalAlign="bottom"
                        formatter={(value) =>
                          getStatusLabel(String(value), "payment")
                        }
                        wrapperStyle={{ fontSize: 11 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyChart />
              )}
            </ChartCard>
          </div>

          {/* Top products */}

          <section className="overflow-hidden rounded-2xl border border-border bg-background">
            <div className="flex flex-col justify-between gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:px-5">
              <div>
                <h2 className="font-semibold">محصولات پرفروش</h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  محصولات با بیشترین فروش در بازه انتخابی
                </p>
              </div>

              <button
                type="button"
                onClick={exportProducts}
                disabled={!analytics.topProducts.length}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 text-xs transition hover:bg-surface disabled:opacity-40"
              >
                <Download size={14} />
                خروجی CSV
              </button>
            </div>

            {analytics.topProducts.length > 0 ? (
              <DataTable
                columns={productColumns}
                data={analytics.topProducts}
                minWidth="650px"
              />
            ) : (
              <EmptyChart />
            )}
          </section>

          {/* Top customers */}

          <section className="overflow-hidden rounded-2xl border border-border bg-background">
            <div className="flex flex-col justify-between gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:px-5">
              <div>
                <h2 className="font-semibold">مشتریان برتر</h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  مشتریان با بیشترین مبلغ خرید موفق
                </p>
              </div>

              <button
                type="button"
                onClick={exportCustomers}
                disabled={!analytics.topCustomers.length}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 text-xs transition hover:bg-surface disabled:opacity-40"
              >
                <Download size={14} />
                خروجی CSV
              </button>
            </div>

            {analytics.topCustomers.length > 0 ? (
              <DataTable
                columns={customerColumns}
                data={analytics.topCustomers}
                minWidth="700px"
              />
            ) : (
              <EmptyChart />
            )}
          </section>

          <p className="text-xs leading-6 text-muted-foreground">
            مبالغ فروش بر اساس پرداخت‌های موفق محاسبه شده‌اند. وضعیت سفارش‌ها و
            پرداخت‌ها نیز بر اساس سفارش‌های ثبت‌شده در بازه انتخابی نمایش داده
            می‌شود.
          </p>
        </>
      )}
    </div>
  );
}
