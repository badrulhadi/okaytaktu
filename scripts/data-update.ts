// Downloads the latest Salaries & Wages Survey figures from OpenDOSM into
// src/data/wages.json and prints what changed. Run with: npm run data:update
//
// It is the only source that can be downloaded. The others are edited by hand:
// npm run data:status says which are due and how.

import { readFile, writeFile } from 'node:fs/promises';
import { latestYear, openDosm, WAGES, year } from './opendosm.ts';

const FILE = new URL('../src/data/wages.json', import.meta.url);

interface Pay {
  median: number;
  mean: number;
}

const all = await openDosm(WAGES);
const surveyYear = latestYear(all);
const rows = all.filter((r) => year(r.date) === surveyYear);

function pay(sex: string, age: string): Pay {
  const row = rows.find((r) => r.sex === sex && r.age === age);
  const [median, mean] = [Number(row?.wages_median), Number(row?.wages_mean)];
  // The rank model needs a mean above the median, so anything else is a bad row.
  if (!(median > 0 && mean > median)) throw new Error(`Missing or odd figures for ${sex}, ${age}, ${surveyYear}: ${JSON.stringify(row)}`);
  return { median, mean };
}

const ages = rows.filter((r) => r.sex === 'both' && /^\d+-\d+$/.test(r.age)).map((r) => r.age);
const ageGroups = ages
  .map((age) => {
    const [from, to] = age.split('-').map(Number);
    return { label: `${from}–${to}`, from, to, ...pay('both', age) };
  })
  .sort((a, b) => a.from - b.from);
if (ageGroups.length < 8) throw new Error(`Expected the age groups for ${surveyYear}, got ${ageGroups.length}`);

const before = JSON.parse(await readFile(FILE, 'utf8'));
const after = {
  source: { ...before.source, year: surveyYear, checkedOn: new Date().toISOString().slice(0, 10) },
  // A survey year's figures come out in the middle of the year after.
  update: { ...before.update, nextCheck: `${surveyYear + 2}-06-30` },
  ...pay('both', 'overall'),
  bySex: { male: pay('male', 'overall'), female: pay('female', 'overall') },
  ageGroups,
};

// One row per line, so changes are easy to read in a diff.
const json = JSON.stringify(after, null, 2).replace(/\{\s+("(?:median|label)"[^{}]*?)\s+\}/g, (_, body: string) => `{ ${body.replace(/\s*\n\s*/g, ' ')} }`);
await writeFile(FILE, json + '\n');

const show = (name: string, old: Pay | undefined, now: Pay) =>
  console.log(`  ${name.padEnd(8)} median RM${old?.median ?? '-'} -> RM${now.median}, mean RM${old?.mean ?? '-'} -> RM${now.mean}`);
console.log(`Salaries & Wages Survey: ${before.source.year} -> ${surveyYear}`);
show('Everyone', before, after);
show('Men', before.bySex.male, after.bySex.male);
show('Women', before.bySex.female, after.bySex.female);
for (const g of ageGroups) show(g.label, before.ageGroups.find((b: { label: string }) => b.label === g.label), g);
console.log('Next: npm test, then look at the page.');
