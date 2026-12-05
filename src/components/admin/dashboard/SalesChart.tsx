"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { colors } from "@/src/styles/tokens";

import type { AdminDashboardSalesMonth } from "@/src/features/admin-dashboard/types/admin-dashboard.types";

interface SalesChartProps {
  data: AdminDashboardSalesMonth[];
}

const compactNumberFormatter = new Intl.NumberFormat("fa-IR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const numberFormatter = new Intl.NumberFormat("fa-IR");

function formatMonth(period: string) {
  const [year, month] = period.split("-").map(Number);

  if (!year || !month) {
    return period;
  }

  return new Intl.DateTimeFormat("fa-IR", {
    month: "short",
  }).format(new Date(year, month - 1, 1));
}

function formatPrice(value: number) {
  return `${numberFormatter.format(value)} تومان`;
}

export function SalesChart({ data }: SalesChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    month: formatMonth(item.period),
  }));

  const hasSales = chartData.some((item) => item.salesAmount > 0);

  return (
    <section className="rounded-xl border border-border bg-background p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">آمار فروش</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            فروش سفارش‌های پرداخت‌شده در ۱۲ ماه اخیر
          </p>
        </div>

        <span className="rounded-lg bg-secondary px-3 py-2 text-xs font-medium">
          ۱۲ ماه اخیر
        </span>
      </div>

      {!hasSales ? (
        <div className="flex h-[300px] items-center justify-center rounded-xl bg-surface px-5 text-center text-sm text-muted-foreground">
          هنوز فروش پرداخت‌شده‌ای برای نمایش در این بازه ثبت نشده است.
        </div>
      ) : (
        <div className="h-[300px] w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="salesGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={colors.primary}
                    stopOpacity={0.18}
                  />
                  <stop
                    offset="95%"
                    stopColor={colors.primary}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={colors.border}
              />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: colors.mutedForeground }}
                axisLine={false}
                tickLine={false}
                interval={1}
              />

              <YAxis
                orientation="right"
                tick={{ fontSize: 11, fill: colors.mutedForeground }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => compactNumberFormatter.format(Number(value))}
              />

              <Tooltip
                formatter={(value) => [formatPrice(Number(value)), "فروش"]}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.period ?? ""
                }
                contentStyle={{
                  direction: "rtl",
                  borderRadius: "10px",
                  border: `1px solid ${colors.border}`,
                  fontFamily: "Vazirmatn Variable",
                }}
              />

              <Area
                type="monotone"
                dataKey="salesAmount"
                stroke={colors.primary}
                strokeWidth={2.5}
                fill="url(#salesGradient)"
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
