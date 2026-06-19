"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import type { SearchInput } from "@/lib/types";
import { trackEvent } from "@/lib/analytics";

/** Saves the current search to the user's dashboard (tier-limited). */
export function SaveSearchButton({ input }: { input: SearchInput }) {
  const { status } = useSession();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setError(null);
    if (status !== "authenticated") {
      signIn("google", { callbackUrl: window.location.href });
      return;
    }
    setState("saving");
    try {
      const res = await fetch("/api/saved-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save.");
        setState("idle");
        if (data.upgrade) router.push("/subscribe");
        return;
      }
      trackEvent("save_search", { vibe: input.vibe, budget: input.totalBudget });
      setState("saved");
    } catch {
      setError("Something went wrong.");
      setState("idle");
    }
  }

  return (
    <div className="flex flex-col items-end">
      <button onClick={save} className="btn-ghost" disabled={state !== "idle"}>
        {state === "saving" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : state === "saved" ? (
          <BookmarkCheck className="h-4 w-4 text-brand" />
        ) : (
          <Bookmark className="h-4 w-4" />
        )}
        {state === "saved" ? "Saved" : "Save search"}
      </button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
