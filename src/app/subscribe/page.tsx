import type { Metadata } from "next";
import { UpgradeButton } from "@/components/subscribe/UpgradeButton";
import { MonsteraLeaf } from "@/components/motifs/Motifs";
import { Check, Minus, ExternalLink, Bell, FileText, Bookmark } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing — TripBudget",
  description:
    "TripBudget is free to use — we earn a small commission when you book. Pro adds PDF reports, saved searches, and price-drop alerts for $1.99/mo.",
};

const FREE = [
  { label: "Unlimited budget searches", on: true },
  { label: "All-in cost breakdowns (flights + hotel + food + car)", on: true },
  { label: "Top 3 ranked trip options per search", on: true },
  { label: "Direct booking links to Aviasales, Hotellook & DiscoverCars", on: true },
  { label: "PDF trip reports", on: false },
  { label: "Save searches (up to 3)", on: false },
  { label: "Price-drop email alerts", on: false },
];

const PRO = [
  { label: "Everything in Free", on: true },
  { label: "Top 8 ranked trips per search", on: true },
  { label: "PDF trip report (top 5 options, printable)", on: true },
  { label: "Save up to 10 searches", on: true },
  { label: "Weekly price-drop email alerts", on: true },
  { label: "Priority support", on: true },
];

const HOW = [
  {
    icon: ExternalLink,
    title: "Affiliate commissions",
    body: "When you click \"Book flights\" or \"Book hotel\" and complete a booking, we earn a small commission from Aviasales, Hotellook, or DiscoverCars. You pay the same price — or less, since we link to deals.",
  },
  {
    icon: Bell,
    title: "Price alerts (Pro)",
    body: "Pro members fund the weekly price-scan infrastructure. At $1.99/mo it's break-even for us — we keep it cheap on purpose.",
  },
  {
    icon: FileText,
    title: "PDF reports (Pro)",
    body: "Trip planning takes time. A shareable PDF lets you loop in a partner, parent, or travel agent. Small upgrade, big convenience.",
  },
];

export default function SubscribePage() {
  return (
    <div className="relative overflow-hidden">
      <MonsteraLeaf className="absolute -right-20 top-10 h-72 w-72 rotate-12 text-brand/[0.05]" />

      <div className="container-page py-14">
        {/* Hero */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-sun" />
            Free to use forever
          </span>
          <h1 className="mt-4 font-display text-4xl text-brand sm:text-5xl">
            Honest pricing.
            <br />
            <span className="italic">You pay nothing.</span>
          </h1>
          <p className="mt-4 text-lg text-ink/75">
            TripBudget is free. We earn a small commission when you book — never
            a markup, never a hidden fee. Pro is optional and costs less than a
            coffee a month.
          </p>
        </div>

        {/* How we make money */}
        <div className="mx-auto mt-12 max-w-3xl">
          <h2 className="text-center font-display text-2xl text-brand">How we make money</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {HOW.map((h) => (
              <div key={h.title} className="rounded-2xl border border-line bg-card p-5 shadow-card">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-jungle-50 text-brand">
                  <h.icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3 font-semibold text-brand">{h.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/70">{h.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Plans */}
        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
          {/* Free */}
          <div className="rounded-2xl border border-line bg-card p-7 shadow-card">
            <h2 className="font-display text-2xl text-brand">Free</h2>
            <p className="mt-1 text-sm text-muted">For planning your next escape</p>
            <div className="mt-4 flex items-end gap-1">
              <span className="price-num text-4xl font-semibold text-ink">$0</span>
              <span className="mb-1 text-muted">/forever</span>
            </div>
            <ul className="mt-6 space-y-3">
              {FREE.map((f) => (
                <li key={f.label} className="flex items-start gap-2.5 text-sm">
                  {f.on ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  ) : (
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-muted/50" />
                  )}
                  <span className={f.on ? "text-ink" : "text-muted/70"}>{f.label}</span>
                </li>
              ))}
            </ul>
            <a href="/results" className="btn-ghost mt-7 w-full">
              Start searching free
            </a>
          </div>

          {/* Pro */}
          <div className="relative rounded-2xl border-2 border-jungle bg-card p-7 shadow-card-hover">
            <span className="absolute -top-3 left-7 rounded-full bg-sun px-3 py-1 text-xs font-semibold text-jungle-800">
              Most popular
            </span>
            <h2 className="font-display text-2xl text-brand">Pro</h2>
            <p className="mt-1 text-sm text-muted">For travelers who plan seriously</p>
            <div className="mt-4 flex items-end gap-1">
              <span className="price-num text-4xl font-semibold text-ink">$1.99</span>
              <span className="mb-1 text-muted">/month</span>
            </div>
            <ul className="mt-6 space-y-3">
              {PRO.map((f) => (
                <li key={f.label} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span className="text-ink">{f.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <UpgradeButton />
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              Cancel anytime · Secure checkout by Stripe
            </p>
          </div>
        </div>

        {/* Pro features callout */}
        <div className="mx-auto mt-10 max-w-4xl grid gap-4 md:grid-cols-3">
          {[
            { icon: FileText, label: "PDF reports", desc: "Share your top 5 trip options as a polished PDF" },
            { icon: Bookmark, label: "10 saved searches", desc: "Come back to your best finds without re-searching" },
            { icon: Bell, label: "Price drop alerts", desc: "We check weekly and email you when a trip gets cheaper" },
          ].map((f) => (
            <div key={f.label} className="flex items-start gap-3 rounded-xl border border-line bg-card p-4">
              <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-jungle-50 text-brand">
                <f.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-ink text-sm">{f.label}</p>
                <p className="text-xs text-muted mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted">
          All prices in USD. Pro billed monthly. Cancel any time — no questions asked.
        </p>
      </div>
    </div>
  );
}
