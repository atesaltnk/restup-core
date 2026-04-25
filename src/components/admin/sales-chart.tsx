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
import { formatCurrency } from "@/lib/utils";

type SalesChartProps = {
  currency: string;
  data: Array<{
    label: string;
    revenue: number;
    orders: number;
    covers: number;
  }>;
};

export function SalesChart({ currency, data }: SalesChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="restupSales" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#111827" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#111827" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#6b7280", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              color: "#111827",
            }}
            formatter={(value) =>
              formatCurrency(typeof value === "number" ? value : 0, currency)
            }
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#111827"
            strokeWidth={2.5}
            fill="url(#restupSales)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
