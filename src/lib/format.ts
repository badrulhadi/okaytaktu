// Turning numbers and dates into text.

import type { Lang } from './i18n';

export function formatRinggit(amount: number): string {
  return 'RM' + Math.round(amount).toLocaleString('en-MY');
}

/** Ratio as text with one decimal, e.g. 1.2. */
export function ratio(value: number, base: number): string {
  return (value / base).toFixed(1);
}

/** "2027-06-01" as "June 2027", or "Jun 2027" in Malay. */
export function monthYear(date: string, lang: Lang): string {
  return new Date(`${date}T00:00`).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-MY', { month: 'long', year: 'numeric' });
}
