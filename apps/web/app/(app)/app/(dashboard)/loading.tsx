export default function DashboardSectionLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="h-7 w-40 rounded-md bg-muted animate-pulse" />
        <div className="h-8 w-24 rounded-md bg-muted animate-pulse" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 rounded-xl bg-muted animate-pulse" />
        <div className="h-32 rounded-xl bg-muted animate-pulse" />
        <div className="h-32 rounded-xl bg-muted animate-pulse" />
      </div>

      <div className="h-64 rounded-xl bg-muted animate-pulse" />
    </main>
  );
}

