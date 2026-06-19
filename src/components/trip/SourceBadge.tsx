import type { DataSource } from "@/lib/types";
import { cn } from "@/lib/utils";

const LABELS: Record<DataSource, string> = {
  amadeus: "Live",
  travelpayouts: "Live",
  numbeo: "Live",
  mock: "Est.",
};

/** Tiny indicator showing whether a price is live or a smart estimate. */
export function SourceBadge({
  source,
  className,
}: {
  source: DataSource;
  className?: string;
}) {
  const live = source !== "mock";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        live ? "bg-jungle-50 text-brand" : "bg-sand text-muted",
        className
      )}
      title={live ? "Live pricing" : "Smart estimate (add API keys for live pricing)"}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", live ? "bg-jungle" : "bg-muted/60")} />
      {LABELS[source]}
    </span>
  );
}
