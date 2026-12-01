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

const salesData = [
  { month: "فروردین", sales: 32 },
  { month: "اردیبهشت", sales: 45 },
  { month: "خرداد", sales: 38 },
  { month: "تیر", sales: 58 },
  { month: "مرداد", sales: 49 },
  { month: "شهریور", sales: 72 },
  { month: "مهر", sales: 65 },
  { month: "آبان", sales: 85 },
  { month: "آذر", sales: 78 },
  { month: "دی", sales: 95 },
  { month: "بهمن", sales: 88 },
  { month: "اسفند", sales: 110 },
];

export function SalesChart() {
  return (
    <section className="rounded-xl border border-border bg-background p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">آمار فروش</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            روند فروش در ۱۲ ماه گذشته
          </p>
        </div>

        <span className="rounded-lg bg-secondary px-3 py-2 text-xs font-medium">
          سال جاری
        </span>
      </div>

      <div className="h-[300px] w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={salesData}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={colors.primary}
                  stopOpacity={0.18}
                />
                <stop offset="95%" stopColor={colors.primary} stopOpacity={0} />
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
              tickFormatter={(value) => `${value}م`}
            />

            <Tooltip
              formatter={(value) => [
                `${Number(value).toLocaleString("fa-IR")} میلیون تومان`,
                "فروش",
              ]}
              contentStyle={{
                direction: "rtl",
                borderRadius: "10px",
                border: `1px solid ${colors.border}`,
                fontFamily: "Vazirmatn Variable",
              }}
            />

            <Area
              type="monotone"
              dataKey="sales"
              stroke={colors.primary}
              strokeWidth={2.5}
              fill="url(#salesGradient)"
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
