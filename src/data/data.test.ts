// Checks the real figures, so a slip in an update (a missing age, a swapped
// column, a wrong date) stops the deploy. Nothing here depends on today's date.

import { describe, expect, it } from 'vitest';
import { bmiBandIndex, lognormalSigma, peakAgeGroup, shareBelow } from '../lib/calc';
import { LIMITS } from '../lib/form';
import { currentWage, currentYear, today, type WageRate } from './current';
import bmiFile from './bmi.json';
import epfFile from './epf-basic-savings.json';
import groupsFile from './income-groups.json';
import healthFile from './health.json';
import heightFile from './height.json';
import wageFile from './minimum-wage.json';
import povertyFile from './poverty.json';
import wagesFile from './wages.json';
import { sources } from './index';

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const files = import.meta.glob<{
  source: { checkedOn: string; verified: boolean };
  update: { how: string; when: string; nextCheck: string; steps: string[] };
}>('./*.json', { eager: true, import: 'default' });

describe('every data file', () => {
  it.each(Object.entries(files))('%s says when it was checked and how to update it', (_, { source, update }) => {
    expect(source.checkedOn).toMatch(DATE);
    expect(typeof source.verified).toBe('boolean');
    expect(update.nextCheck).toMatch(DATE);
    expect(update.nextCheck > source.checkedOn, 'move nextCheck past checkedOn').toBe(true);
    expect(update.how && update.when).toBeTruthy();
    expect(update.steps.length).toBeGreaterThan(0);
  });

  it.each(Object.entries(sources))('%s has a source to show in both languages', (_, s) => {
    for (const name of [s.name.en, s.name.ms]) {
      expect(name).toBeTruthy();
      expect(name).not.toContain('{');
    }
    expect(s.url).toMatch(/^https:\/\//);
    expect(s.link).toBeTruthy();
  });
});

describe('wages.json', () => {
  it('has figures the rank model can use: mean above median', () => {
    for (const g of [wagesFile, wagesFile.bySex.male, wagesFile.bySex.female, ...wagesFile.ageGroups]) {
      expect(() => lognormalSigma(g.median, g.mean)).not.toThrow();
    }
  });

  it('has age groups with no gaps, covering every age the form accepts', () => {
    const groups = wagesFile.ageGroups;
    for (let i = 1; i < groups.length; i++) expect(groups[i].from).toBe(groups[i - 1].to + 1);
    expect(groups[0].from).toBeLessThanOrEqual(LIMITS.age.min);
    expect(groups.at(-1)!.to).toBeGreaterThanOrEqual(LIMITS.age.max);
  });

  it('still peaks at 40–44', () => {
    const peak = peakAgeGroup(wagesFile.ageGroups);
    expect(peak.label, 'The peak moved: change "early 40s" in verdictPoints (en.ts, ms.ts) and verdictRising in state.svelte.ts').toBe('40–44');
  });
});

describe('epf-basic-savings.json', () => {
  it.each(Object.entries(epfFile.years))('%s has every age from 18 to 60, rising each year', (_, table) => {
    expect(Object.keys(table).map(Number)).toEqual(Array.from({ length: 43 }, (_, i) => 18 + i));
    const amounts = Object.values(table);
    for (let i = 1; i < amounts.length; i++) expect(amounts[i]).toBeGreaterThan(amounts[i - 1]);
  });

  it('matches the levels at 60 that KWSP announced', () => {
    const announced: Record<string, number> = { 2026: 270000, 2027: 300000, 2028: 330000, 2029: 360000, 2030: 390000 };
    for (const [year, table] of Object.entries(epfFile.years)) {
      if (announced[year]) expect(table['60'], `${year}, age 60`).toBe(announced[year]);
    }
  });
});

describe('income-groups.json and poverty.json', () => {
  it('has limits near the 40th and 80th percentiles of household income', () => {
    const { b40Below, t20From, householdMedian, householdMean } = groupsFile;
    expect(shareBelow(b40Below, householdMedian, householdMean)).toBeCloseTo(0.4, 1);
    expect(shareBelow(t20From, householdMedian, householdMean)).toBeCloseTo(0.8, 1);
  });

  it('has a poverty line inside B40, from the same survey year', () => {
    expect(povertyFile.line).toBeGreaterThan(0);
    expect(povertyFile.line).toBeLessThan(groupsFile.b40Below);
    expect(povertyFile.source.year).toBe(groupsFile.source.year);
  });
});

describe('minimum-wage.json', () => {
  it('has full dates, rising rates, and a law or an announcement behind each', () => {
    const rates = wageFile.rates as WageRate[];
    rates.forEach((r, i) => {
      expect(r.from).toMatch(DATE);
      expect(r.gazetted ? r.order : r.announcedIn).toBeTruthy();
      if (i) expect(r.monthly).toBeGreaterThan(rates[i - 1].monthly);
      if (i) expect(r.from > rates[i - 1].from).toBe(true);
    });
    expect(rates[0].gazetted).toBe(true);
  });
});

describe('height.json, bmi.json and health.json', () => {
  it('has believable heights in cm', () => {
    for (const h of [heightFile.male, heightFile.female]) {
      expect(h.mean).toBeGreaterThan(140);
      expect(h.mean).toBeLessThan(190);
      expect(h.sd).toBeGreaterThan(4);
      expect(h.sd).toBeLessThan(10);
    }
  });

  it('has BMI bands with no gaps that add up to everyone', () => {
    for (const bands of [bmiFile.male, bmiFile.female]) {
      expect(bands.reduce((t, b) => t + b.share, 0)).toBeCloseTo(1, 2);
      for (let i = 1; i < bands.length; i++) expect(bands[i].from).toBe(bands[i - 1].to);
      expect(bmiBandIndex(10, bands)).toBe(0);
      expect(bmiBandIndex(90, bands)).toBe(bands.length - 1);
    }
    const { normal, over, obese } = bmiFile.cutoffs;
    expect(normal < over && over < obese).toBe(true);
  });

  it('has health figures as percentages, with the unaware among those who have it', () => {
    for (const f of [healthFile.diabetes, healthFile.highBloodPressure]) {
      expect(f.unaware).toBeLessThan(f.all);
      expect(f.unaware).toBeGreaterThan(0);
      expect(f.all).toBeLessThan(100);
    }
    const { all, before } = healthFile.overweightOrObese;
    expect(all, 'factWeightNote says "up from"').toBeGreaterThan(before.all);
    expect(before.year).toBeLessThan(healthFile.source.year);
  });
});

describe('picking the figure for today', () => {
  it('uses the local date', () => {
    expect(today(new Date(2027, 0, 1, 0, 5))).toBe('2027-01-01');
  });

  it('switches the year on 1 January, and keeps the last one if the new table is missing', () => {
    expect(currentYear([2026, 2027], '2026-12-31')).toBe(2026);
    expect(currentYear([2026, 2027], '2027-01-01')).toBe(2027);
    expect(currentYear([2026], '2027-01-01')).toBe(2026);
    expect(currentYear([2027], '2026-12-31')).toBe(2027);
  });

  it('switches the minimum wage on its date, but only once gazetted', () => {
    const rate = (monthly: number, from: string, gazetted: boolean) => ({ monthly, from, gazetted, url: '', link: '' });
    const announced = [rate(1700, '2025-02-01', true), rate(2000, '2027-06-01', false)];
    const gazetted = [announced[0], { ...announced[1], gazetted: true }];
    const pick = (rates: WageRate[], date: string) => {
      const { now, next } = currentWage(rates, date);
      return [now.monthly, next?.monthly ?? null];
    };
    expect(pick(announced, '2027-05-31')).toEqual([1700, 2000]);
    expect(pick(announced, '2027-06-01')).toEqual([1700, null]);
    expect(pick(gazetted, '2027-05-31')).toEqual([1700, 2000]);
    expect(pick(gazetted, '2027-06-01')).toEqual([2000, null]);
  });
});
