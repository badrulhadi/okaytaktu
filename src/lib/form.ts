// What the form accepts: reading typed text, and the allowed ranges.

export interface Limit {
  min: number;
  max: number;
}

/**
 * Ages follow the data: DOSM pay stops at 64, and BMI ranges start at 18.
 * The rest are wide on purpose: they catch typing slips, not unusual people.
 */
export const LIMITS = {
  age: { min: 18, max: 64 },
  salary: { min: 100, max: 1_000_000 },
  epf: { min: 0, max: 20_000_000 },
  height: { min: 100, max: 230 },
  weight: { min: 25, max: 300 },
} satisfies Record<string, Limit>;

/** True when something numeric was typed and the value is in range. */
export function inRange(input: string, value: number, limit: Limit): boolean {
  return /\d/.test(input) && !input.trim().startsWith('-') && value >= limit.min && value <= limit.max;
}

/** Keeps the digits of what was typed, so "RM 3,500" becomes 3500. Sen are dropped: "3,500.50" is 3500. */
export function parseRinggit(input: string): number {
  const digits = input.trim().replace(/\.\d{0,2}$/, '').replace(/[^0-9]/g, '').slice(0, 12);
  return digits ? Number(digits) : 0;
}

/** A height or weight as typed ("172.5", "172,5 cm"); 0 when there is no number. */
export function parseMeasure(input: string): number {
  return Number.parseFloat(input.replace(',', '.').replace(/[^\d.]/g, '')) || 0;
}

/** Height in cm; also accepts metres, so "1.72" is read as 172 (but "1" alone is just 1). */
export function parseHeight(input: string): number {
  const v = parseMeasure(input);
  return /\d[.,]\d/.test(input) && v < 3 ? Math.round(v * 1000) / 10 : v;
}
