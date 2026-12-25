import { describe, expect, it } from 'vitest';
import {
  ageGroupFor,
  closestAgeGroup,
  basicSavingsFor,
  incomeGroup,
  lognormalSigma,
  middleHalf,
  normalCdf,
  outOf100,
  peakAgeGroup,
  shareBelow,
  topPercent,
  verdictLevel,
  payOkay,
  bmi,
  bmiBandIndex,
  bmiCategory,
  heightShareBelow,
  normalWeightRange,
} from './calc';

// Made-up round figures: these test the maths, so updating the real data never
// breaks them. src/data/data.test.ts checks the real figures.
const salaries = {
  median: 3000,
  mean: 3800,
  ageGroups: [
    { label: '15–24', from: 15, to: 24, median: 1800, mean: 2200 },
    { label: '25–34', from: 25, to: 34, median: 2600, mean: 3200 },
    { label: '35–44', from: 35, to: 44, median: 3800, mean: 4600 },
    { label: '45–64', from: 45, to: 64, median: 2900, mean: 4100 },
  ],
};
const groups = { b40Below: 5000, t20From: 12000 };
const cutoffs = { normal: 18.5, over: 23, obese: 27.5 };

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

describe('age groups', () => {

  it('has no group outside 15 to 64', () => {
    expect(ageGroupFor(14, salaries.ageGroups)).toBeNull();
    expect(ageGroupFor(65, salaries.ageGroups)).toBeNull();
  });

  it('puts boundary ages in the right group', () => {
    expect(ageGroupFor(34, salaries.ageGroups)?.label).toBe('25–34');
    expect(ageGroupFor(35, salaries.ageGroups)?.label).toBe('35–44');
  });

  it('finds the peak earning group', () => {
    expect(peakAgeGroup(salaries.ageGroups).label).toBe('35–44');
  });
});

describe('basicSavingsFor', () => {
  it('looks up the exact age, and gives null when the table has none', () => {
    const byAge = { '30': 26000, '31': 30000 };
    expect(basicSavingsFor(30, byAge)).toBe(26000);
    expect(basicSavingsFor(31.9, byAge)).toBe(30000);
    expect(basicSavingsFor(61, byAge)).toBeNull();
  });
});

describe('age comparison helpers', () => {
  it('puts a quarter of earners on each side of the middle half', () => {
    const g = salaries.ageGroups[1];
    const { low, high } = middleHalf(g.median, g.mean);
    expect(low).toBeLessThan(g.median);
    expect(high).toBeGreaterThan(g.median);
    expect(shareBelow(low, g.median, g.mean)).toBeCloseTo(0.25, 4);
    expect(shareBelow(high, g.median, g.mean)).toBeCloseTo(0.75, 4);
  });

  it('finds the age group with the nearest median salary', () => {
    const groups = salaries.ageGroups;
    expect(closestAgeGroup(3700, groups)).toBe(groups[2]);
    expect(closestAgeGroup(1000, groups)).toBe(groups[0]);
    // RM2,900 is exactly the 45–64 median, but only ages up to the peak count.
    expect(closestAgeGroup(2900, groups)).toBe(groups[1]);
    expect(closestAgeGroup(9000, groups)).toBe('above');
    expect(closestAgeGroup(0, groups)).toBeNull();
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

describe('bmiBandIndex', () => {
  it('starts a band at its lower end and leaves the last one open', () => {
    const bands = [
      { from: 0, to: 18.5, share: 0.1 },
      { from: 18.5, to: 25, share: 0.5 },
      { from: 25, to: null, share: 0.4 },
    ];
    expect([10, 18.4, 18.5, 24.9, 25, 60].map((v) => bmiBandIndex(v, bands))).toEqual([0, 0, 1, 1, 2, 2]);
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
    expect([18.4, 18.5, 22.9, 23, 27.4, 27.5].map((v) => bmiCategory(v, cutoffs))).toEqual([
      'under', 'normal', 'normal', 'over', 'over', 'obese',
    ]);
  });

  it('gives a weight range whose ends are normal and whose neighbours are not', () => {
    for (let cm = 100; cm <= 250; cm++) {
      const { low, high } = normalWeightRange(cm, cutoffs);
      expect(bmiCategory(bmi(cm, low), cutoffs)).toBe('normal');
      expect(bmiCategory(bmi(cm, high), cutoffs)).toBe('normal');
      expect(bmiCategory(bmi(cm, low - 1), cutoffs)).toBe('under');
      expect(bmiCategory(bmi(cm, high + 1), cutoffs)).toBe('over');
    }
  });
});
