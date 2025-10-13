// apps/web/components/reports/NetTrendChart.tsx
"use client";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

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

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" fontSize={12} tickMargin={8} />
          <YAxis fontSize={12} tickFormatter={(v) => fmt(Number(v)).replace(/[^0-9.,-]+/g, "")} />
          <Tooltip formatter={(value: any) => fmt(Number(value))} />
          <Line type="monotone" dataKey="net" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
