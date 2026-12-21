// Downloads the latest DOSM figures from OpenDOSM and writes them to
// src/data/hies.json (Household Income Survey) and src/data/wages.json
// (Salaries & Wages Survey, by age group and by sex). Run with: npm run data
//
// The B40/M40/T20 cut-offs are not published as an OpenDOSM file, so they live
// in src/data/income-groups.json and are edited by hand.

import { writeFile } from 'node:fs/promises';

const BASE = 'https://storage.dosm.gov.my';
const OUT = new URL('../src/data/hies.json', import.meta.url);
const OUT_WAGES = new URL('../src/data/wages.json', import.meta.url);

async function csv(name) {
  const res = await fetch(`${BASE}/${name}.csv`);
  if (!res.ok) throw new Error(`${name}.csv: HTTP ${res.status}`);
  const [head, ...lines] = (await res.text()).trim().split(/\r?\n/);
  const keys = head.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((v, i) => [keys[i], v])));
}

const latest = (rows) => rows.reduce((a, b) => (b.date > a.date ? b : a));
const year = (date) => Number(date.slice(0, 4));

const [national, inequality, poverty, wagesAge] = await Promise.all([
  csv('hies/hh_income'),
  csv('hies/hh_inequality'),
  csv('hies/hh_poverty'),
  csv('labour/wages_age'),
]);

const nat = latest(national);
const surveyYear = year(nat.date);

const previous = national.filter((r) => year(r.date) < surveyYear).reduce((a, b) => (b.date > a.date ? b : a));

const data = {
  source: 'Department of Statistics Malaysia (DOSM), Household Income Survey, via OpenDOSM',
  sourceUrl: 'https://open.dosm.gov.my',
  year: surveyYear,
  verified: true,
  fetchedAt: new Date().toISOString().slice(0, 10),
  national: {
    median: Number(nat.income_median),
    mean: Number(nat.income_mean),
    previousYear: year(previous.date),
    previousMedian: Number(previous.income_median),
  },
  gini: Number(latest(inequality).gini),
  povertyAbsolute: Number(latest(poverty).poverty_absolute),
};

await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
console.log(`Wrote ${OUT.pathname}: ${surveyYear} survey, national median RM${data.national.median}`);

// Salaries & Wages Survey: both sexes, latest year, overall and each age group.
const wageRows = wagesAge.filter((r) => r.sex === 'both');
const wageYear = Math.max(...wageRows.map((r) => year(r.date)));
const thisYear = wageRows.filter((r) => year(r.date) === wageYear);
const overall = thisYear.find((r) => r.age === 'overall');
if (!overall) throw new Error(`No overall wages row for ${wageYear}`);
const ageGroups = thisYear
  .filter((r) => /^\d+-\d+$/.test(r.age))
  .map((r) => {
    const [from, to] = r.age.split('-').map(Number);
    return { label: `${from}–${to}`, from, to, median: Number(r.wages_median), mean: Number(r.wages_mean) };
  })
  .sort((a, b) => a.from - b.from);
if (ageGroups.length < 8) throw new Error(`Expected age groups for ${wageYear}, got ${ageGroups.length}`);

// Overall salary for men and women, same year, for the pay-gap figure.
const bySexRow = (sex) => {
  const r = wagesAge.find((x) => x.sex === sex && x.age === 'overall' && year(x.date) === wageYear);
  if (!r) throw new Error(`No overall ${sex} wages row for ${wageYear}`);
  return { median: Number(r.wages_median), mean: Number(r.wages_mean) };
};
const bySex = { male: bySexRow('male'), female: bySexRow('female') };

const wages = {
  source: 'Department of Statistics Malaysia (DOSM), Salaries & Wages Survey, via OpenDOSM',
  sourceUrl: 'https://open.dosm.gov.my/data-catalogue/wages_age',
  year: wageYear,
  verified: true,
  fetchedAt: new Date().toISOString().slice(0, 10),
  coverage: 'Full-time paid employees who are Malaysian citizens, aged 15 to 64, monthly salaries and wages in their main job',
  median: Number(overall.wages_median),
  mean: Number(overall.wages_mean),
  ageGroups,
  bySex,
};

await writeFile(OUT_WAGES, JSON.stringify(wages, null, 2) + '\n');
console.log(`Wrote ${OUT_WAGES.pathname}: ${wageYear} survey, median RM${wages.median}, ${ageGroups.length} age groups`);
