export const sources = ["direct", "google", "naver", "search", "social", "email", "ads", "referral"] as const;
export type Source = (typeof sources)[number];
export type Visit = { source: Source; start: boolean };

type Counts = Record<string, number>;
export type Totals = {
  visits: number;
  views: number;
  sources: Counts;
};
export type Traffic = { since: string; total: Totals; days: Record<string, Totals> };
export type Report = { since: string; today: Totals; week: Totals; month: Totals; total: Totals };

const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });
const dateKey = (now: number, daysAgo = 0) => dateFormat.format(now - daysAgo * 86_400_000);
const empty = (): Totals => ({ visits: 0, views: 0, sources: {} });

function increment(counts: Counts, key: string, amount = 1) {
  counts[key] = (counts[key] ?? 0) + amount;
}

export function recordVisit(data: Traffic | null, event: Visit, now = Date.now()): Traffic {
  const today = dateKey(now);
  const traffic: Traffic = data ?? { since: today, total: empty(), days: {} };
  const day = (traffic.days[today] ??= empty());
  for (const counts of [day, traffic.total]) {
    counts.views++;
    if (event.start) {
      counts.visits++;
      increment(counts.sources, event.source);
    }
  }
  const cutoff = dateKey(now, 29);
  for (const date of Object.keys(traffic.days)) if (date < cutoff) delete traffic.days[date];
  return traffic;
}

export function reportVisits(traffic: Traffic | null, now = Date.now()): Report {
  const today = dateKey(now);
  function recent(days: number) {
    const start = dateKey(now, days - 1);
    const result = empty();
    for (const [date, counts] of Object.entries(traffic?.days ?? {})) {
      if (date < start || date > today) continue;
      result.visits += counts.visits;
      result.views += counts.views;
      for (const [key, count] of Object.entries(counts.sources)) increment(result.sources, key, count);
    }
    return result;
  }
  const { visits, views, sources } = traffic?.total ?? empty();
  return {
    since: traffic?.since ?? "",
    today: recent(1),
    week: recent(7),
    month: recent(30),
    total: { visits, views, sources },
  };
}
