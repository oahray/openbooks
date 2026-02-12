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

const gridStroke = "var(--border)";
const tickFill = "var(--muted-foreground)";
const tooltipStyles = {
  contentStyle: {
    backgroundColor: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
  },
  labelStyle: { color: "var(--popover-foreground)" },
  itemStyle: { color: "var(--popover-foreground)" },
};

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
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={gridStroke}
            />
            <XAxis
              dataKey="date"
              fontSize={12}
              tickMargin={8}
              stroke={gridStroke}
              tick={{ fill: tickFill }}
            />
            <YAxis
              fontSize={12}
              tickFormatter={(v) => fmt(Number(v))}
              width={88}
              stroke={gridStroke}
              tick={{ fill: tickFill }}
            />
            <Tooltip
              formatter={(value) => fmt(Number(value))}
              contentStyle={tooltipStyles.contentStyle}
              labelStyle={tooltipStyles.labelStyle}
              itemStyle={tooltipStyles.itemStyle}
            />
            <Bar
              dataKey="net"
              fill="var(--primary)"
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
