/** Date helpers for the month-range travel-window picker. */

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Next `count` months as { value: "YYYY-MM", label: "Mar 2026" }. */
export function upcomingMonths(count = 8): Array<{ value: string; label: string }> {
  const out: Array<{ value: string; label: string }> = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    out.push({
      value: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`,
      label: d.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
    });
  }
  return out;
}

/** First bookable day of a "YYYY-MM" month (never in the past). */
export function monthStartISO(ym: string): string {
  const first = `${ym}-01`;
  const t = tomorrowISO();
  return first < t ? t : first;
}

/** Last day of a "YYYY-MM" month. */
export function monthEndISO(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return `${ym}-${pad(last)}`;
}
