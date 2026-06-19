"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";

export function UpgradeButton({ className }: { className?: string }) {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPro =
    (session?.user as { subscriptionTier?: string } | undefined)?.subscriptionTier === "pro";

  if (status === "authenticated" && isPro) {
    return (
      <Link href="/dashboard" className={className ?? "btn-accent w-full"}>
        You&apos;re on Pro — go to dashboard
      </Link>
    );
  }

  async function upgrade() {
    setError(null);
    if (status !== "authenticated") {
      signIn("google", { callbackUrl: "/subscribe" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not start checkout.");
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Something went wrong. Try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={upgrade} disabled={loading} className={className ?? "btn-accent w-full"}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {status === "authenticated" ? "Upgrade to Pro" : "Sign in & upgrade"}
      </button>
      {error && <p className="mt-2 text-center text-xs text-red-600">{error}</p>}
    </div>
  );
}
