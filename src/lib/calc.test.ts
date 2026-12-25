import { describe, expect, it } from 'vitest';
import {
  ageGroupFor,
  closestAgeGroup,
  basicSavingsFor,
  formatRinggit,
  incomeGroup,
  lognormalSigma,
  middleHalf,
  normalCdf,
  outOf100,
  parseRinggit,
  peakAgeGroup,
  ratio,
  shareBelow,
  topPercent,
  verdictLevel,
  payOkay,
  bmi,
  bmiBandIndex,
  bmiCategory,
  heightShareBelow,
  normalWeightRange,
  parseHeight,
  parseMeasure,
  inRange,
  LIMITS,
} from './calc';
import body from '../data/body.json';
import hies from '../data/hies.json';
import groups from '../data/income-groups.json';
import salaries from '../data/wages.json';
import basicSavings from '../data/epf-basic-savings.json';

describe('normalCdf', () => {
  it('matches known values', () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 7);
    expect(normalCdf(1)).toBeCloseTo(0.841345, 5);
    expect(normalCdf(-1.96)).toBeCloseTo(0.024998, 5);
  });
});

describe('lognormalSigma', () => {
  it('rejects a mean that is not above the median', () => {
    expect(() => lognormalSigma(100, 100)).toThrow();
    expect(() => lognormalSigma(0, 100)).toThrow();
  });
});

describe('shareBelow', () => {
  it('puts the median at exactly half', () => {
    expect(shareBelow(salaries.median, salaries.median, salaries.mean)).toBeCloseTo(0.5, 7);
    expect(shareBelow(hies.national.median, hies.national.median, hies.national.mean)).toBeCloseTo(0.5, 7);
  });

  it('rises with income', () => {
    const a = shareBelow(2000, salaries.median, salaries.mean);
    const b = shareBelow(5000, salaries.median, salaries.mean);
    expect(a).toBeLessThan(0.5);
    expect(b).toBeGreaterThan(0.5);
  });

  it('is 0 for no income', () => {
    expect(shareBelow(0, salaries.median, salaries.mean)).toBe(0);
  });

  it('roughly lines up with the B40/M40/T20 cut-offs', () => {
    // The model is an estimate; it should still place the official cut-offs
    // near the 40th and 80th percentiles.
    const b40 = shareBelow(groups.b40Below, hies.national.median, hies.national.mean);
    const t20 = shareBelow(groups.t20From, hies.national.median, hies.national.mean);
    expect(b40).toBeGreaterThan(0.35);
    expect(b40).toBeLessThan(0.45);
    expect(t20).toBeGreaterThan(0.75);
    expect(t20).toBeLessThan(0.85);
  });
});

describe('outOf100 and topPercent', () => {
  it('always leaves a dot for "you"', () => {
    expect(outOf100(1)).toBe(99);
    expect(outOf100(0)).toBe(0);
    expect(outOf100(0.624)).toBe(62);
  });

  it('formats the top share', () => {
    expect(topPercent(0.5)).toBe('50');
    expect(topPercent(0.995)).toBe('0.5');
    expect(topPercent(0.99999)).toBe('0.1');
    expect(topPercent(0)).toBe('99');
  });

  it('always agrees with outOf100: Top x% + out-earn n = 100', () => {
    for (let i = 1; i < 10000; i++) {
      const share = i / 10000;
      const n = outOf100(share);
      const top = Number(topPercent(share));
      if (top >= 1 && n >= 1) expect(n + top).toBe(100);
    }
    expect(topPercent(0.605)).toBe('39');
    expect(outOf100(0.605)).toBe(61);
  });
});

describe('incomeGroup', () => {
  it('uses the cut-offs as boundaries', () => {
    expect(incomeGroup(groups.b40Below - 1, groups)).toBe('B40');
    expect(incomeGroup(groups.b40Below, groups)).toBe('M40');
    expect(incomeGroup(groups.t20From - 1, groups)).toBe('M40');
    expect(incomeGroup(groups.t20From, groups)).toBe('T20');
  });
});

describe('ringgit helpers', () => {
  it('parses what people type', () => {
    expect(parseRinggit('RM 3,500')).toBe(3500);
    expect(parseRinggit('')).toBe(0);
    expect(parseRinggit('abc')).toBe(0);
    expect(parseRinggit('3,500.50')).toBe(3500);
    expect(parseRinggit('3500.')).toBe(3500);
    expect(parseRinggit('3.500')).toBe(3500);
  });

  it('formats amounts', () => {
    expect(formatRinggit(10802)).toBe('RM10,802');
    expect(ratio(3500, 2940)).toBe('1.2');
  });
});

describe('age groups', () => {
  it('covers every age from 15 to 64 with no gaps', () => {
    for (let age = 15; age <= 64; age++) expect(ageGroupFor(age, salaries.ageGroups)).not.toBeNull();
  });

  it('has no group outside 15 to 64', () => {
    expect(ageGroupFor(14, salaries.ageGroups)).toBeNull();
    expect(ageGroupFor(65, salaries.ageGroups)).toBeNull();
  });

  it('puts boundary ages in the right group', () => {
    expect(ageGroupFor(29, salaries.ageGroups)?.label).toBe('25–29');
    expect(ageGroupFor(30, salaries.ageGroups)?.label).toBe('30–34');
  });

  it('has a mean above the median in every group, so the spread can be estimated', () => {
    for (const g of salaries.ageGroups) expect(() => lognormalSigma(g.median, g.mean)).not.toThrow();
  });

  it('finds the peak earning group', () => {
    const peak = peakAgeGroup(salaries.ageGroups);
    expect(salaries.ageGroups.every((g) => g.median <= peak.median)).toBe(true);
  });
});

describe('EPF Basic Savings', () => {
  it('covers every age from 18 to 60, rising each year', () => {
    const rows = basicSavings.byAge;
    expect(rows.map((r) => r.age)).toEqual(Array.from({ length: 43 }, (_, i) => 18 + i));
    for (let i = 1; i < rows.length; i++) expect(rows[i].amount).toBeGreaterThan(rows[i - 1].amount);
  });

  it('matches the KWSP figures for 2026', () => {
    expect(basicSavingsFor(30, basicSavings.byAge)).toBe(26300);
    expect(basicSavingsFor(55, basicSavings.byAge)).toBe(203000);
    expect(basicSavingsFor(60, basicSavings.byAge)).toBe(270000);
  });

  it('returns null outside 18 to 60', () => {
    expect(basicSavingsFor(17, basicSavings.byAge)).toBeNull();
    expect(basicSavingsFor(61, basicSavings.byAge)).toBeNull();
  });
});

describe('age comparison helpers', () => {
  it('puts a quarter of earners on each side of the middle half', () => {
    const g = salaries.ageGroups.find((x) => x.label === '30–34')!;
    const { low, high } = middleHalf(g.median, g.mean);
    expect(low).toBeLessThan(g.median);
    expect(high).toBeGreaterThan(g.median);
    expect(shareBelow(low, g.median, g.mean)).toBeCloseTo(0.25, 4);
    expect(shareBelow(high, g.median, g.mean)).toBeCloseTo(0.75, 4);
  });

  it('finds the age group with the nearest median salary', () => {
    const groups = salaries.ageGroups;
    const near = closestAgeGroup(3800, groups);
    expect(near).not.toBe('above');
    expect(near && near !== 'above' ? near.label : '').toBe('40–44');
    expect(closestAgeGroup(1000, groups)).toBe(groups[0]);
    // RM3,500 is near both 35–39 and 50–54; only ages up to the peak count.
    const mid = closestAgeGroup(3500, groups);
    expect(mid && mid !== 'above' ? mid.label : '').toBe('35–39');
    expect(closestAgeGroup(9000, groups)).toBe('above');
    expect(closestAgeGroup(0, groups)).toBeNull();
  });
});

describe('salary by sex', () => {
  it('has men and women for the same survey year, with mean above median', () => {
    for (const sex of ['male', 'female'] as const) {
      const r = salaries.bySex[sex];
      expect(r.median).toBeGreaterThan(0);
      expect(() => lognormalSigma(r.median, r.mean)).not.toThrow();
    }
  });
});

describe('pay check', () => {
  const okay = (salary: number, n: number) => payOkay(salary, n, 1700, 2705);

  it('passes on either test: rank for age, or the poverty line', () => {
    expect(okay(1900, 40)).toBe(true);
    expect(okay(1900, 39)).toBe(false);
    expect(okay(2705, 10)).toBe(true);
    expect(okay(2704, 10)).toBe(false);
  });

  it('never passes below the minimum wage', () => {
    expect(okay(1699, 60)).toBe(false);
    expect(okay(1700, 60)).toBe(true);
  });
});

describe('overall verdict level', () => {
  it('counts three checks', () => {
    expect(verdictLevel([true, true, true])).toBe('all');
    expect(verdictLevel([true, false, true])).toBe('half');
    expect(verdictLevel([false, false, true])).toBe('few');
    expect(verdictLevel([false, false, false])).toBe('few');
  });

  it('counts two checks when savings are skipped', () => {
    expect(verdictLevel([true, true])).toBe('all');
    expect(verdictLevel([true, false])).toBe('half');
    expect(verdictLevel([false, false])).toBe('few');
  });

  it('has nothing to praise without checks', () => {
    expect(verdictLevel([])).toBe('few');
  });
});

describe('height and BMI', () => {
  it('puts the average height at half', () => {
    expect(heightShareBelow(167, 167, 7)).toBeCloseTo(0.5, 6);
    expect(heightShareBelow(174, 167, 7)).toBeCloseTo(0.841, 2);
    expect(heightShareBelow(0, 167, 7)).toBe(0);
  });

  it('computes BMI to one decimal', () => {
    expect(bmi(170, 65)).toBe(22.5);
    expect(bmi(0, 65)).toBe(0);
  });

  it('uses the Ministry of Health cut-offs', () => {
    expect([18.4, 18.5, 22.9, 23, 27.4, 27.5].map(bmiCategory)).toEqual([
      'under', 'normal', 'normal', 'over', 'over', 'obese',
    ]);
  });

  it('gives a weight range whose ends are normal and whose neighbours are not', () => {
    for (let cm = 100; cm <= 250; cm++) {
      const { low, high } = normalWeightRange(cm);
      expect(bmiCategory(bmi(cm, low))).toBe('normal');
      expect(bmiCategory(bmi(cm, high))).toBe('normal');
      expect(bmiCategory(bmi(cm, low - 1))).toBe('under');
      expect(bmiCategory(bmi(cm, high + 1))).toBe('over');
    }
  });

  it('has bands that cover every BMI and add up to everyone', () => {
    for (const sex of ['male', 'female'] as const) {
      const bands = body.bmi[sex];
      expect(bands.reduce((t, b) => t + b.share, 0)).toBeCloseTo(1, 2);
      expect([10, 18.5, 24.9, 25, 34.9, 60].map((v) => bmiBandIndex(v, bands))).toEqual([0, 1, 1, 2, 3, 4]);
    }
  });

  it('parses heights and weights', () => {
    expect(parseHeight('172.5')).toBe(172.5);
    expect(parseHeight('172 cm')).toBe(172);
    expect(parseHeight('1.72')).toBe(172);
    expect(parseHeight('1,72 m')).toBe(172);
    expect(parseHeight('17')).toBe(17);
    expect(parseHeight('1')).toBe(1);
    expect(parseHeight('2')).toBe(2);
    expect(parseMeasure('65,5')).toBe(65.5);
    expect(parseMeasure('')).toBe(0);
  });
});

describe('form limits', () => {
  it('accepts the ends of each range and rejects just outside', () => {
    for (const limit of Object.values(LIMITS)) {
      expect(inRange(String(limit.min), limit.min, limit)).toBe(true);
      expect(inRange(String(limit.max), limit.max, limit)).toBe(true);
      expect(inRange(String(limit.max + 1), limit.max + 1, limit)).toBe(false);
      if (limit.min > 0) expect(inRange(String(limit.min - 1), limit.min - 1, limit)).toBe(false);
    }
  });

  it('rejects empty, wordy and negative input, but takes a zero EPF balance', () => {
    expect(inRange('', 0, LIMITS.epf)).toBe(false);
    expect(inRange('abc', 0, LIMITS.epf)).toBe(false);
    expect(inRange('-3500', 3500, LIMITS.salary)).toBe(false);
    expect(inRange('0', 0, LIMITS.epf)).toBe(true);
  });
});
