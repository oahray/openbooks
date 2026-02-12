export function PercentBar({ value, total }: { value: number; total: number }) {
  const pct =
    total > 0
      ? Math.min(100, Math.max(0, Math.round((value / total) * 100)))
      : 0;
  return (
    <span className="ml-2 inline-flex h-2 w-24 overflow-hidden rounded bg-muted align-middle">
      <span className="h-full bg-primary" style={{ width: `${pct}%` }} />
    </span>
  );
}
