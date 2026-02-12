// apps/web/components/reports/NetTrendChart.tsx
"use client";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export function NetTrendChart({
  data,
  currency,
}: {
  data: { date: string; net: number }[];
  currency: string;
}) {
  const fmt = (v: number) => {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(v);
    } catch {
      return `${v.toFixed(2)} ${currency}`;
    }
  };

  // Width heuristic:
  // - On small datasets, let the chart just fill the container (no forced scroll).
  // - When there are many buckets, make each bar wide enough and allow horizontal scroll.
  const baseWidthPerBar = 48;
  const naturalWidth = data.length * baseWidthPerBar;
  const needsScroll = naturalWidth > 600;
  const chartWidth = needsScroll ? naturalWidth : undefined;

  return (
    <div className="h-70 w-full overflow-x-auto">
      <div
        style={{
          minWidth: needsScroll ? chartWidth : "100%",
          height: "100%",
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 16, bottom: 8, left: 56 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" fontSize={12} tickMargin={8} />
            <YAxis
              fontSize={12}
              tickFormatter={(v) => fmt(Number(v))}
              width={88}
            />
            <Tooltip formatter={(value) => fmt(Number(value))} />
            <Bar
              dataKey="net"
              fill="hsl(var(--primary))"
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
