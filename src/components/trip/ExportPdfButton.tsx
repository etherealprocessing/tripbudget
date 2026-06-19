"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileDown, Lock } from "lucide-react";
import type { SearchInput } from "@/lib/types";

/** Builds the /api/pdf query from a search input. */
function pdfUrl(input: SearchInput): string {
  const p = new URLSearchParams({
    origin: input.origin,
    totalBudget: String(input.totalBudget),
    nights: String(input.nights),
    dateRangeStart: input.dateRangeStart,
    dateRangeEnd: input.dateRangeEnd,
    vibe: input.vibe,
    includeRentalCar: String(input.includeRentalCar),
    travelers: String(input.travelers),
  });
  return `/api/pdf?${p.toString()}`;
}

/**
 * PDF export trigger. PDF is a Pro feature: unauthenticated / free users are
 * routed to /subscribe; the API route is the server-side source of truth.
 */
export function ExportPdfButton({ input }: { input: SearchInput }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isPro =
    (session?.user as { subscriptionTier?: string } | undefined)?.subscriptionTier === "pro";

  function handleClick() {
    if (status !== "authenticated") {
      router.push("/subscribe");
      return;
    }
    if (!isPro) {
      router.push("/subscribe");
      return;
    }
    setLoading(true);
    window.open(pdfUrl(input), "_blank");
    setTimeout(() => setLoading(false), 1500);
  }

  return (
    <button onClick={handleClick} className="btn-ghost" disabled={loading}>
      {isPro ? <FileDown className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
      {loading ? "Generating…" : isPro ? "Export PDF" : "Export PDF (Pro)"}
    </button>
  );
}
