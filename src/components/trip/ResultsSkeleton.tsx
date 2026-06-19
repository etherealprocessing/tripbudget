/** Loading placeholder grid shown via Suspense while the engine prices trips. */
export function ResultsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-line bg-card p-5 shadow-card"
        >
          <div className="flex justify-between">
            <div className="h-6 w-32 rounded bg-line" />
            <div className="h-6 w-10 rounded bg-line" />
          </div>
          <div className="mt-6 h-10 w-40 rounded bg-line" />
          <div className="mt-3 h-2 w-full rounded-full bg-line" />
          <div className="mt-5 space-y-3">
            <div className="h-4 w-full rounded bg-line/70" />
            <div className="h-4 w-5/6 rounded bg-line/70" />
            <div className="h-4 w-4/6 rounded bg-line/70" />
          </div>
          <div className="mt-6 h-10 w-full rounded-full bg-line" />
        </div>
      ))}
    </div>
  );
}
