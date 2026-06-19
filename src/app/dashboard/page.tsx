import type { Metadata } from "next";
import Link from "next/link";
import { getServerAuthSession } from "@/lib/auth";
import { listSavedSearches } from "@/lib/data/searches";
import { listAlerts } from "@/lib/data/alerts";
import { isSupabaseConfigured } from "@/lib/supabase";
import { SignInCta } from "@/components/dashboard/SignInCta";
import { SavedSearchList } from "@/components/dashboard/SavedSearchList";
import { AlertList } from "@/components/dashboard/AlertList";
import { Sparkles, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = { title: "Your dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { upgraded?: string };
}) {
  const session = await getServerAuthSession();

  if (!session?.user) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-display text-4xl text-brand">Your trip dashboard</h1>
        <p className="mx-auto mt-3 max-w-md text-ink/70">
          Sign in to save searches, set price-drop alerts, and export PDF reports.
        </p>
        <div className="mt-6 flex justify-center">
          <SignInCta />
        </div>
      </div>
    );
  }

  const user = session.user;
  const isPro = user.subscriptionTier === "pro";
  const saved = user.id ? await listSavedSearches(user.id) : [];
  const alerts = user.id ? await listAlerts(user.id) : [];

  return (
    <div className="container-page py-10">
      {searchParams.upgraded === "1" && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-jungle/30 bg-jungle-50 px-4 py-3 text-sm text-brand">
          <CheckCircle2 className="h-5 w-5" />
          You&apos;re on Pro now — PDF export, 10 saved searches, and price alerts are unlocked.
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-brand sm:text-4xl">
            Welcome back{user.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
        </div>
        <span
          className={
            isPro
              ? "inline-flex items-center gap-1.5 rounded-full bg-jungle px-3 py-1.5 text-sm font-semibold text-white"
              : "inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-medium text-muted"
          }
        >
          <Sparkles className="h-4 w-4" />
          {isPro ? "Pro member" : "Free plan"}
        </span>
      </div>

      {!isPro && (
        <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-jungle/20 bg-card p-5 shadow-card sm:flex-row sm:items-center">
          <p className="text-sm text-ink/80">
            Upgrade to <span className="font-semibold text-brand">Pro ($1.99/mo)</span> for
            PDF reports, 10 saved searches, and price-drop alerts.
          </p>
          <Link href="/subscribe" className="btn-accent shrink-0">
            Upgrade to Pro
          </Link>
        </div>
      )}

      {!isSupabaseConfigured() && (
        <p className="mt-6 rounded-xl border border-dashed border-line bg-card/60 px-4 py-3 text-sm text-muted">
          Supabase isn&apos;t configured yet, so saved searches and alerts
          won&apos;t persist. Add your Supabase keys to <code>.env.local</code> to
          enable them.
        </p>
      )}

      <section className="mt-10">
        <h2 className="font-display text-2xl text-brand">Saved searches</h2>
        <p className="mt-1 text-sm text-muted">
          {isPro ? "Up to 10 saved." : "Free plan keeps up to 3."}
        </p>
        <div className="mt-4">
          <SavedSearchList initial={saved} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl text-brand">Price alerts</h2>
        <p className="mt-1 text-sm text-muted">
          {isPro
            ? "We check weekly and email you when a trip drops below your threshold."
            : "A Pro feature — upgrade to get notified when prices fall."}
        </p>
        <div className="mt-4">
          <AlertList initial={alerts} />
        </div>
      </section>
    </div>
  );
}
