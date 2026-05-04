export function DataError({
  title = "We couldn't load this data.",
  message = "Refresh the page or try again in a moment.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm"
    >
      <p className="font-medium text-destructive">{title}</p>
      <p className="mt-1 text-muted-foreground">{message}</p>
    </div>
  );
}
