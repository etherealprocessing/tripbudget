"use client";

import { useState } from "react";
import { Mail, Check } from "lucide-react";

export function EmailCapture({
  variant = "inline",
}: {
  variant?: "inline" | "banner";
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/email-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-brand">
        <Check className="h-4 w-4" />
        You&apos;re in — we&apos;ll email you the best budget trips.
      </p>
    );
  }

  const isBanner = variant === "banner";

  return (
    <form
      onSubmit={submit}
      className={
        isBanner
          ? "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
          : "flex gap-2"
      }
    >
      <div className="relative flex-1">
        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email for price alerts & trip ideas"
          className="field pl-10 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="btn-primary shrink-0"
      >
        {status === "loading" ? "Saving…" : "Get alerts"}
      </button>
      {status === "error" && (
        <p className="text-xs text-red-600">Something went wrong. Try again.</p>
      )}
    </form>
  );
}
