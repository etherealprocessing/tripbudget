"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";

const PUBLISHER_ID = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * A single AdSense slot. Renders nothing in production when AdSense isn't
 * configured; shows a labeled placeholder in development so layout stays clear.
 * Ads are always below the fold / out of the core search flow per the spec.
 */
export function AdSlot({
  slot,
  className,
  label = "Advertisement",
  format = "auto",
}: {
  slot?: string;
  className?: string;
  label?: string;
  format?: string;
}) {
  useEffect(() => {
    if (!PUBLISHER_ID) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* no-op */
    }
  }, []);

  if (!PUBLISHER_ID) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div
        className={cn(
          "grid h-24 w-full place-items-center rounded-xl border border-dashed border-line bg-card/50 text-xs uppercase tracking-wide text-muted/70",
          className
        )}
      >
        {label} slot
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-wide text-muted/60">
        {label}
      </p>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={PUBLISHER_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
