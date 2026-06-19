import Link from "next/link";
import { SearchForm } from "@/components/search/SearchForm";
import { EmailCapture } from "@/components/EmailCapture";
import { MonsteraLeaf, CloudWisp } from "@/components/motifs/Motifs";
import { Wallet, Sparkles, FileText, ArrowRight, Plane, Hotel, Utensils } from "lucide-react";

const STEPS = [
  {
    icon: Wallet,
    title: "Set your number",
    body: "Tell us your all-in budget, your home airport, trip length, and the vibe you're after.",
  },
  {
    icon: Sparkles,
    title: "We do the math",
    body: "We price real flights, hotels, daily spend, and car rental across dozens of destinations.",
  },
  {
    icon: FileText,
    title: "Book what fits",
    body: "Get ranked trips that actually fit your budget — with one tap to book each piece.",
  },
];

const POPULAR = [
  { label: "Tropical from Houston · 7 nights · $2,200", href: "/results?origin=IAH&totalBudget=2200&nights=7&vibe=tropical&dateRangeStart=2026-07-01&dateRangeEnd=2026-12-31&includeRentalCar=false" },
  { label: "9-night Caribbean from Dallas · $2,800", href: "/results?origin=DFW&totalBudget=2800&nights=9&vibe=tropical&dateRangeStart=2026-07-01&dateRangeEnd=2026-12-31&includeRentalCar=false" },
  { label: "City break from NYC · 4 nights · $1,500", href: "/results?origin=JFK&totalBudget=1500&nights=4&vibe=city&dateRangeStart=2026-07-01&dateRangeEnd=2026-12-31&includeRentalCar=false" },
  { label: "Europe from Boston · 7 nights · $3,500", href: "/results?origin=BOS&totalBudget=3500&nights=7&vibe=international&dateRangeStart=2026-07-01&dateRangeEnd=2026-12-31&includeRentalCar=false" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <MonsteraLeaf className="absolute -right-16 -top-10 h-72 w-72 rotate-12 text-brand/[0.06]" />
        <MonsteraLeaf className="absolute -left-20 top-40 h-64 w-64 -rotate-12 text-brand/[0.05]" />
        <CloudWisp className="absolute right-1/4 top-24 h-16 w-64 text-sun/20" />

        <div className="container-page relative pb-10 pt-14 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-brand">
              <span className="h-1.5 w-1.5 rounded-full bg-sun" />
              Budget-first travel planning
            </span>
            <h1 className="mt-5 text-balance font-display text-4xl leading-[1.05] text-brand sm:text-6xl">
              Travel by your <span className="italic">budget</span>,
              <br className="hidden sm:block" /> not your search bar.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-balance text-lg text-ink/75">
              Every other tool makes you search, then sticker-shocks you at
              checkout. TripBudget starts with your number and shows only the
              trips that fit it — flights, hotel, daily spend, and car, all in.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-3xl animate-fade-up">
            <SearchForm variant="hero" />
            <p className="mt-3 text-center text-xs text-muted">
              No account needed to search · Estimates include flights + hotel +
              daily spend{" "}
              <span className="text-muted/70">· We may earn a commission, never at your cost</span>
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-line bg-card p-6 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-jungle-50 text-brand">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="price-num text-sm text-muted">0{i + 1}</span>
              </div>
              <h3 className="mt-4 text-xl text-brand">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What "all-in" means */}
      <section className="container-page pb-16">
        <div className="overflow-hidden rounded-2xl border border-line bg-jungle text-white">
          <div className="grid gap-8 p-8 sm:p-12 md:grid-cols-2">
            <div>
              <h2 className="text-balance font-display text-3xl text-white">
                One honest number. No checkout surprises.
              </h2>
              <p className="mt-4 text-jungle-50/85">
                Most trips blow the budget on the stuff people forget to add up.
                We bake it all into a single all-in estimate so you can compare
                destinations apples-to-apples.
              </p>
              <Link href="/results" className="btn-accent mt-6">
                Start a search <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 self-center">
              {[
                { icon: Plane, label: "Round-trip flights" },
                { icon: Hotel, label: "Hotel for the stay" },
                { icon: Utensils, label: "Daily food & transit" },
                { icon: Wallet, label: "Optional rental car" },
              ].map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl bg-card/10 px-4 py-3 text-sm"
                >
                  <item.icon className="h-5 w-5 text-sun" />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Email capture */}
      <section className="container-page pb-10">
        <div className="rounded-2xl border border-line bg-card p-6 shadow-card sm:p-8">
          <div className="mx-auto max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Price alerts & trip ideas — free
            </p>
            <h2 className="mt-1 font-display text-2xl text-brand">
              Know before prices go up
            </h2>
            <p className="mt-2 mb-5 text-sm text-ink/70">
              We scan for price drops and send you the best budget trips every week. No spam, unsubscribe anytime.
            </p>
            <EmailCapture variant="banner" />
          </div>
        </div>
      </section>

      {/* Popular searches */}
      <section className="container-page pb-20">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl text-brand">Popular right now</h2>
          <Link href="/blog" className="text-sm font-medium text-brand hover:underline">
            Read the guides →
          </Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {POPULAR.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="group flex items-center justify-between rounded-xl border border-line bg-card px-5 py-4 transition-colors hover:border-jungle/40"
            >
              <span className="font-medium text-ink">{p.label}</span>
              <ArrowRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
