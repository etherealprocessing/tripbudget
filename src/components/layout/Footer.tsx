import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { MountainRidge } from "@/components/motifs/Motifs";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/results", label: "Trip search" },
      { href: "/subscribe", label: "Pro & PDF export" },
      { href: "/dashboard", label: "Saved trips" },
    ],
  },
  {
    title: "Guides",
    links: [
      { href: "/blog", label: "All guides" },
      {
        href: "/blog/cheapest-tropical-trips-from-houston-under-1500",
        label: "Tropical under $1,500",
      },
      {
        href: "/blog/cheapest-months-to-fly-houston-to-cancun",
        label: "Best months to Cancun",
      },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About & transparency" },
      { href: "/subscribe", label: "Pricing" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 bg-jungle text-jungle-50">
      <MountainRidge className="absolute -top-[1px] left-0 w-full text-sand" />
      <div className="container-page grid gap-10 pb-12 pt-20 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="rounded-xl bg-card/95 px-3 py-2 [width:fit-content]">
            <Logo />
          </div>
          <p className="mt-4 max-w-xs text-sm text-jungle-50/80">
            Travel by your budget, not your search bar. All-in trip estimates
            that actually fit your number.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wide text-sun">
              {col.title}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-jungle-50/85 transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-jungle-50/70 sm:flex-row">
          <p>© {new Date().getFullYear()} TripBudget. All-in estimates, no surprises.</p>
          <p>
            Prices are estimates. We may earn a commission on bookings — it
            never changes your price.
          </p>
        </div>
      </div>
    </footer>
  );
}
