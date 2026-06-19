import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import { getAdminMetrics } from "@/lib/data/metrics";
import { formatUSD } from "@/lib/utils";
import { Users, Crown, Search, Bookmark, Bell, TrendingUp, Mail, DollarSign } from "lucide-react";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
      <div className="flex items-center gap-2 text-muted">
        <Icon className="h-4 w-4" />
        <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
      </div>
      <p className="price-num mt-2 text-3xl font-semibold text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

// Revenue model assumptions (clearly labeled as projections)
const REVENUE_MODEL = [
  {
    stream: "Affiliate commissions",
    assumption: "4% of searches → booking click → $70 avg commission",
    formula: "searches × 0.04 × $70",
    at1k: "$2,800",
    at5k: "$14,000",
    at20k: "$56,000",
    notes: "Primary revenue. Aviasales pays ~3-5%; Hotellook ~5-7%.",
  },
  {
    stream: "Display ads (AdSense / Mediavine)",
    assumption: "$4 RPM on results pages; 2 page-views per search session",
    formula: "searches × 2 × $4/1000",
    at1k: "$8",
    at5k: "$40",
    at20k: "$160",
    notes: "Mediavine threshold is 50k sessions/mo. Start with AdSense.",
  },
  {
    stream: "Pro subscriptions",
    assumption: "2% of active users convert @ $1.99/mo",
    formula: "users × 0.02 × $1.99",
    at1k: "~$40",
    at5k: "~$200",
    at20k: "~$800",
    notes: "Secondary. Mainly for retention and PDF/alerts features.",
  },
  {
    stream: "Email list (future)",
    assumption: "10% CTR on deal emails → $70 commission",
    formula: "list × 0.10 × $70 × send-frequency",
    at1k: "TBD",
    at5k: "TBD",
    at20k: "TBD",
    notes: "Not yet monetised. Capture emails now; monetise at scale.",
  },
];

export default async function AdminPage() {
  const session = await getServerAuthSession();
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();

  if (!adminEmail || session?.user?.email?.toLowerCase() !== adminEmail) {
    notFound();
  }

  const m = await getAdminMetrics();

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl text-brand sm:text-4xl">Owner dashboard</h1>
      <p className="mt-1 text-sm text-muted">Private metrics for {adminEmail}</p>

      {!m.configured && (
        <p className="mt-6 rounded-xl border border-dashed border-line bg-card/60 px-4 py-3 text-sm text-muted">
          Supabase isn&apos;t configured — add your service-role key to populate metrics.
        </p>
      )}

      {/* Key metrics */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard icon={TrendingUp} label="MRR (Pro)" value={formatUSD(m.mrr)} sub={`${m.proUsers} Pro × $1.99/mo`} />
        <MetricCard icon={Users} label="Total users" value={m.totalUsers.toLocaleString()} />
        <MetricCard icon={Search} label="Searches (30d)" value={m.searches30d.toLocaleString()} sub={`${m.totalSearches.toLocaleString()} all-time`} />
        <MetricCard icon={Mail} label="Email list" value={m.emailCaptures.toLocaleString()} sub="Captured via homepage & results" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <MetricCard icon={Crown} label="Pro members" value={m.proUsers.toLocaleString()} sub={m.totalUsers ? `${Math.round((m.proUsers / m.totalUsers) * 100)}% conversion` : undefined} />
        <MetricCard icon={Bookmark} label="Saved searches" value={m.savedSearches.toLocaleString()} />
        <MetricCard icon={Bell} label="Active alerts" value={m.activeAlerts.toLocaleString()} />
      </div>

      {/* Affiliate revenue estimate */}
      <div className="mt-6 rounded-2xl border border-jungle/20 bg-jungle p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-sun">
          Estimated affiliate revenue (30d)
        </p>
        <p className="price-num mt-2 text-4xl font-semibold">{formatUSD(m.estAffiliateRevenue30d)}</p>
        <p className="mt-2 text-sm text-jungle-50/80">
          Projection only — assumes 4% of searches convert to a booking at ~$70 avg commission.
          Actual clicks tracked in GA4 via UTM on every &ldquo;Book&rdquo; link.
        </p>
      </div>

      {/* Revenue model */}
      <section className="mt-10">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="h-5 w-5 text-brand" />
          <h2 className="font-display text-2xl text-brand">Revenue model</h2>
        </div>
        <p className="mb-5 text-sm text-muted">
          Projections at 1k / 5k / 20k monthly searches. Affiliate is the primary revenue stream.
          Subscriptions and ads are secondary until traffic scales.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-line bg-card shadow-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line bg-sand/60 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                <th className="px-5 py-3">Revenue stream</th>
                <th className="px-4 py-3">Assumption</th>
                <th className="px-4 py-3 text-right">1k searches/mo</th>
                <th className="px-4 py-3 text-right">5k searches/mo</th>
                <th className="px-4 py-3 text-right">20k searches/mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {REVENUE_MODEL.map((r) => (
                <tr key={r.stream} className="hover:bg-sand/40">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{r.stream}</p>
                    <p className="text-xs text-muted">{r.notes}</p>
                  </td>
                  <td className="px-4 py-3.5 text-muted text-xs">{r.assumption}</td>
                  <td className="price-num px-4 py-3.5 text-right font-semibold text-ink">{r.at1k}</td>
                  <td className="price-num px-4 py-3.5 text-right font-semibold text-brand">{r.at5k}</td>
                  <td className="price-num px-4 py-3.5 text-right font-semibold text-brand">{r.at20k}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-jungle/30 bg-jungle-50/40">
                <td className="px-5 py-3.5 font-semibold text-ink" colSpan={2}>Total estimate</td>
                <td className="price-num px-4 py-3.5 text-right font-bold text-ink">~$2,848</td>
                <td className="price-num px-4 py-3.5 text-right font-bold text-brand">~$14,240</td>
                <td className="price-num px-4 py-3.5 text-right font-bold text-brand">~$56,960</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Key levers: (1) grow organic search traffic with destination SEO pages, (2) improve affiliate CTR with better booking UX,
          (3) build email list for re-engagement. Exit story: recurring traffic, owned email list, search data, scalable affiliate revenue.
        </p>
      </section>
    </div>
  );
}
