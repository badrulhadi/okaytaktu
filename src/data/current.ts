// Picks which of several dated figures applies today, so a new year's table or
// a new minimum wage can be added early and takes over by itself.

import type { Lang } from '../lib/i18n';

/** Today in the user's own time zone, as "2027-01-31". */
export function today(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** The latest year that has started. Falls back to the earliest one if none has. */
export function currentYear(years: number[], date: string): number {
  const sorted = [...years].sort((a, b) => a - b);
  return sorted.filter((y) => `${y}-01-01` <= date).at(-1) ?? sorted[0];
}

export interface WageRate {
  monthly: number;
  /** First day it applies, "2027-06-01". */
  from: string;
  /** False while it is only announced: shown as coming, never used as the current rate. */
  gazetted: boolean;
  /** The law, once gazetted. */
  order?: Record<Lang, string>;
  announcedIn?: Record<Lang, string>;
  exception?: Record<Lang, string>;
  url: string;
  link: string;
}

/** The minimum wage in force, and the next one coming (null when none is known). */
export function currentWage(rates: WageRate[], date: string): { now: WageRate; next: WageRate | null } {
  const sorted = [...rates].sort((a, b) => a.from.localeCompare(b.from));
  const now = sorted.filter((r) => r.gazetted && r.from <= date).at(-1) ?? sorted[0];
  return { now, next: sorted.find((r) => r.from > date) ?? null };
}
