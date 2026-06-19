import type { Metadata } from "next";
import Link from "next/link";
import { MonsteraLeaf } from "@/components/motifs/Motifs";
import { ShieldCheck, Wallet, LineChart } from "lucide-react";

export const metadata: Metadata = {
  title: "About & transparency",
  description:
    "Why TripBudget is budget-first, how we make money, and the promise that our incentives stay aligned with yours.",
};

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden">
      <MonsteraLeaf className="absolute -left-16 top-24 h-72 w-72 -rotate-12 text-brand/[0.05]" />
      <div className="container-page py-14">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-display text-4xl text-brand sm:text-5xl">
            Travel should start with your budget.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-ink/80">
            Every travel site is built the same way: search a place, get a price,
            then watch that price balloon once you add the hotel, the food, and
            the car. TripBudget flips it. You tell us the number you&apos;re
            comfortable spending, and we only show you trips that actually fit it
            — everything included.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex gap-4 rounded-2xl border border-line bg-card p-5 shadow-card">
              <Wallet className="h-6 w-6 shrink-0 text-brand" />
              <div>
                <h2 className="font-display text-xl text-brand">Budget-first, always</h2>
                <p className="mt-1 text-sm text-ink/75">
                  We rank trips by value — how much trip you get for your money —
                  not by whatever the booking sites want to push. The all-in
                  number is the whole point.
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-2xl border border-line bg-card p-5 shadow-card">
              <ShieldCheck className="h-6 w-6 shrink-0 text-brand" />
              <div>
                <h2 className="font-display text-xl text-brand">How we make money</h2>
                <p className="mt-1 text-sm text-ink/75">
                  When you book through our links, our partners pay us a small
                  commission — <span className="font-medium text-ink">your price is exactly the same</span>.
                  We also offer an optional <Link href="/subscribe" className="text-brand underline">$1.99/mo Pro plan</Link> for
                  PDF reports, saved searches, and price alerts. A few non-intrusive
                  ads sit below the results. That&apos;s it — no markups, no
                  hidden fees.
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-2xl border border-line bg-card p-5 shadow-card">
              <LineChart className="h-6 w-6 shrink-0 text-brand" />
              <div>
                <h2 className="font-display text-xl text-brand">Honest estimates</h2>
                <p className="mt-1 text-sm text-ink/75">
                  Flight and hotel prices come from live travel APIs; daily-spend
                  figures come from cost-of-living data per city. We label every
                  number as live or estimated, and final prices are always set by
                  the booking provider.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-jungle/20 bg-jungle p-8 text-center text-white">
            <h2 className="font-display text-2xl">Ready to travel by your budget?</h2>
            <Link href="/results" className="btn-accent mt-5">
              Start a free search
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
