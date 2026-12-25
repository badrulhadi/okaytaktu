// The only file that reads the data JSON. Everything else imports from here.
//
// Each JSON file holds its figures, a `source` (name in both languages, year,
// link) that the page shows, and an `update` note saying when and how to
// refresh it. `npm run data:status` lists what is due. `update` is for people:
// it isn't used here, so the build leaves it out.

import type { AgeGroup, BmiBand, BmiCutoffs, GroupCutoffs, Sex } from '../lib/calc';
import type { Lang } from '../lib/i18n';
import * as bmiFile from './bmi.json';
import { currentWage, currentYear, today, type WageRate } from './current';
import * as epfFile from './epf-basic-savings.json';
import * as groupsFile from './income-groups.json';
import * as healthFile from './health.json';
import * as heightFile from './height.json';
import * as wageFile from './minimum-wage.json';
import * as povertyFile from './poverty.json';
import * as wagesFile from './wages.json';

export interface Source {
  /** "{year}" in the file is already filled in. */
  name: Record<Lang, string>;
  url: string;
  /** Text of the link, e.g. "open.dosm.gov.my". */
  link: string;
  /** False while the figures haven't been matched with the published report. */
  verified: boolean;
}

interface FileSource extends Source {
  tag: string;
}

const date = today();

function source(s: FileSource, year: number): Source {
  const fill = (text: string) => text.replace('{year}', String(year));
  return { name: { en: fill(s.name.en), ms: fill(s.name.ms) }, url: s.url, link: s.link, verified: s.verified };
}

/** Short label for a card's corner and the share image, e.g. "DOSM 2025". */
const tag = (s: FileSource, year: number) => `${s.tag} ${year}`;

/** Full-time employees who are Malaysian citizens: overall, by sex and by age group. */
export const wages = {
  median: wagesFile.median,
  mean: wagesFile.mean,
  bySex: wagesFile.bySex,
  ageGroups: wagesFile.ageGroups as AgeGroup[],
  tag: tag(wagesFile.source, wagesFile.source.year),
};

/** Household-income limits. Never a rank for one person's salary. */
export const incomeGroups: GroupCutoffs = { b40Below: groupsFile.b40Below, t20From: groupsFile.t20From };

/** Average monthly poverty line for a household. */
export const povertyLine = povertyFile.line;

const rates = currentWage(wageFile.rates as WageRate[], date);
export const minimumWage = { monthly: rates.now.monthly, next: rates.next };

const epfYears: Record<string, Record<string, number>> = epfFile.years;
const epfYear = currentYear(Object.keys(epfYears).map(Number), date);
const epfAges = Object.keys(epfYears[epfYear]).map(Number);

/** KWSP's Basic Savings for each exact age, this year. */
export const epf = {
  byAge: epfYears[epfYear],
  ages: { from: Math.min(...epfAges), to: Math.max(...epfAges) },
  tag: tag(epfFile.source, epfYear),
};

export const height = {
  bySex: { male: heightFile.male, female: heightFile.female } as Record<Sex, { mean: number; sd: number }>,
  ages: heightFile.ages,
  tag: tag(heightFile.source, heightFile.source.year),
};

export const bmi = {
  bands: { male: bmiFile.male, female: bmiFile.female } as Record<Sex, BmiBand[]>,
  /** Ministry of Health limits, lower than the WHO's 25 and 30. */
  cutoffs: bmiFile.cutoffs as BmiCutoffs,
  tag: tag(bmiFile.source, bmiFile.source.year),
};

/** Percent of adults. `unaware` is also out of all adults. */
export const health = {
  diabetes: healthFile.diabetes,
  highBloodPressure: healthFile.highBloodPressure,
  overweightOrObese: healthFile.overweightOrObese,
  tag: tag(healthFile.source, healthFile.source.year),
};

/** Every source, in the order the sources popup lists them. */
export const sources = {
  wages: source(wagesFile.source, wagesFile.source.year),
  incomeGroups: source(groupsFile.source, groupsFile.source.year),
  poverty: source(povertyFile.source, povertyFile.source.year),
  minimumWage: {
    name: rates.now.order ?? { en: '', ms: '' },
    url: rates.now.url,
    link: rates.now.link,
    verified: wageFile.source.verified,
  },
  epf: source(epfFile.source, epfYear),
  height: source(heightFile.source, heightFile.source.year),
  bmi: source(bmiFile.source, bmiFile.source.year),
  health: source(healthFile.source, healthFile.source.year),
} satisfies Record<string, Source>;

export type SourceId = keyof typeof sources;
