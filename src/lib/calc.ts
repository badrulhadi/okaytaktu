// Income comparisons. DOSM publishes a median and a mean for each survey but
// no full distribution, so we model income as lognormal: the median fixes its
// centre and the mean/median ratio fixes its spread. The result is an
// estimate, which the page says.

export type IncomeGroup = 'B40' | 'M40' | 'T20';

export interface GroupCutoffs {
  b40Below: number;
  t20From: number;
}

/** Spread (sigma) of a lognormal distribution with this median and mean. */
export function lognormalSigma(median: number, mean: number): number {
  if (!(median > 0) || !(mean > median)) throw new Error('mean must be greater than median, both positive');
  return Math.sqrt(2 * Math.log(mean / median));
}

/** Standard normal cumulative distribution (Abramowitz and Stegun 7.1.26, error under 1.5e-7). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + (0.3275911 * Math.abs(z)) / Math.SQRT2);
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  const erf = 1 - poly * Math.exp((-z * z) / 2);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

/** Estimated share of people earning less than `income` (0 to 1). */
export function shareBelow(income: number, median: number, mean: number): number {
  if (!(income > 0)) return 0;
  return normalCdf(Math.log(income / median) / lognormalSigma(median, mean));
}

/** How many of 100 people earn less, kept between 0 and 99 so one dot is always "you". */
export function outOf100(share: number): number {
  return Math.min(99, Math.max(0, Math.round(share * 100)));
}

/**
 * "Top N%" figure as text: one decimal under 1%, otherwise 100 minus
 * outOf100, so "Top 40%" always sits with "out-earn 60 in 100". At most 99.
 */
export function topPercent(share: number): string {
  const top = (1 - share) * 100;
  if (top < 1) return Math.max(0.1, top).toFixed(1);
  return String(Math.min(99, Math.max(1, 100 - outOf100(share))));
}

export function incomeGroup(householdIncome: number, cutoffs: GroupCutoffs): IncomeGroup {
  if (householdIncome < cutoffs.b40Below) return 'B40';
  if (householdIncome < cutoffs.t20From) return 'M40';
  return 'T20';
}

/** Ratio as text with one decimal, e.g. 1.2. */
export function ratio(value: number, base: number): string {
  return (value / base).toFixed(1);
}

/** Keeps the digits of what was typed, so "RM 3,500" becomes 3500. */
export function parseRinggit(input: string): number {
  const digits = input.replace(/[^0-9]/g, '').slice(0, 8);
  return digits ? Number(digits) : 0;
}

export function formatRinggit(amount: number): string {
  return 'RM' + Math.round(amount).toLocaleString('en-MY');
}

export interface AgeGroup {
  label: string;
  from: number;
  to: number;
  median: number;
  mean: number;
}

/** The age group an age falls in, or null when DOSM has no group for it (under 15 or over 64). */
export function ageGroupFor<T extends AgeGroup>(age: number, groups: T[]): T | null {
  return groups.find((g) => age >= g.from && age <= g.to) ?? null;
}

/** The age group with the highest median pay. */
export function peakAgeGroup<T extends AgeGroup>(groups: T[]): T {
  return groups.reduce((a, b) => (b.median > a.median ? b : a));
}

/** z-score of the 75th percentile of a standard normal. */
const Z75 = 0.6744897501960817;

/**
 * The middle half of earners (25th to 75th percentile) under the same
 * lognormal model used for ranks.
 */
export function middleHalf(median: number, mean: number): { low: number; high: number } {
  const s = lognormalSigma(median, mean);
  return { low: median * Math.exp(-s * Z75), high: median * Math.exp(s * Z75) };
}

/**
 * The age group whose median salary is closest to `salary`, looking only at
 * ages up to the peak: pay rises then falls with age, so "you earn like a
 * typical 35–39-year-old" means career stage, not the later decline.
 * Returns 'above' when the salary is higher than the peak median.
 */
export function closestAgeGroup<T extends AgeGroup>(salary: number, groups: T[]): T | 'above' | null {
  if (!(salary > 0) || groups.length === 0) return null;
  const peak = peakAgeGroup(groups);
  if (salary > peak.median) return 'above';
  const rising = groups.filter((g) => g.from <= peak.from);
  return rising.reduce((a, b) => (Math.abs(b.median - salary) < Math.abs(a.median - salary) ? b : a));
}

// ---- EPF Basic Savings ----

export interface BasicSavingsRow {
  age: number;
  amount: number;
}

/** KWSP's Basic Savings level for an exact age; null outside the table (18 to 60). */
export function basicSavingsFor(age: number, rows: BasicSavingsRow[]): number | null {
  return rows.find((r) => r.age === Math.floor(age))?.amount ?? null;
}

// ---- Verdict ----

export type VerdictLevel = 'top' | 'well' | 'middle' | 'getting' | 'early';

/** The verdict word's level from how many in 100 earn less (0 to 99). */
export function verdictLevel(outOf100: number): VerdictLevel {
  if (outOf100 >= 90) return 'top';
  if (outOf100 >= 70) return 'well';
  if (outOf100 >= 40) return 'middle';
  if (outOf100 >= 20) return 'getting';
  return 'early';
}

// ---- Height and BMI (health; never linked to salary) ----

export type Sex = 'male' | 'female';

/** Estimated share of people shorter than `cm`, treating height as normal around the mean. */
export function heightShareBelow(cm: number, mean: number, sd: number): number {
  if (!(cm > 0) || !(sd > 0)) return 0;
  return normalCdf((cm - mean) / sd);
}

export function bmi(cm: number, kg: number): number {
  if (!(cm > 0) || !(kg > 0)) return 0;
  const m = cm / 100;
  // One decimal, so the category always matches the number shown.
  return Math.round((kg / (m * m)) * 10) / 10;
}

/** Share of adults with a BMI from `from` up to (not including) `to`. */
export interface BmiBand {
  from: number;
  to: number | null;
  share: number;
}

/** Index of the band a BMI falls in. */
export function bmiBandIndex(value: number, bands: BmiBand[]): number {
  return bands.findIndex((b) => value >= b.from && (b.to === null || value < b.to));
}

export type BmiCategory = 'under' | 'normal' | 'over' | 'obese';

/** Malaysia's Ministry of Health cut-offs, lower than the WHO's 25 and 30. */
export const BMI_CUTOFFS = { normal: 18.5, over: 23, obese: 27.5 };

export function bmiCategory(value: number): BmiCategory {
  if (value < BMI_CUTOFFS.normal) return 'under';
  if (value < BMI_CUTOFFS.over) return 'normal';
  if (value < BMI_CUTOFFS.obese) return 'over';
  return 'obese';
}

/** Whole-kg weights that give a normal BMI at this height. */
export function normalWeightRange(cm: number): { low: number; high: number } {
  let low = Math.floor(BMI_CUTOFFS.normal * (cm / 100) ** 2);
  while (bmiCategory(bmi(cm, low)) === 'under') low++;
  let high = Math.ceil(BMI_CUTOFFS.over * (cm / 100) ** 2);
  while (bmiCategory(bmi(cm, high)) !== 'normal' && high > low) high--;
  return { low, high };
}

/** A height or weight as typed ("172.5", "172,5 cm"); 0 when empty or outside the range. */
export function parseMeasure(input: string, min: number, max: number): number {
  const v = Number.parseFloat(input.replace(',', '.').replace(/[^\d.]/g, ''));
  return v >= min && v <= max ? v : 0;
}

/** Height in cm; also accepts metres, so "1.72" is read as 172. */
export function parseHeight(input: string): number {
  const metres = parseMeasure(input, 1, 2.5);
  return metres ? Math.round(metres * 1000) / 10 : parseMeasure(input, 100, 250);
}
