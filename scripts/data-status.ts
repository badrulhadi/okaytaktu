// Lists every data file, how old it is and what is due, with the steps to
// update it. Changes nothing. Run with: npm run data:status

import { readdir, readFile } from 'node:fs/promises';
import { HOUSEHOLD_INCOME, latestYear, openDosm, WAGES } from './opendosm.ts';

const DIR = new URL('../src/data/', import.meta.url);
const today = new Date().toISOString().slice(0, 10);

interface DataFile {
  source: { year?: number; checkedOn: string; verified: boolean };
  update: { how: string; when: string; nextCheck: string; steps: string[] };
  years?: Record<string, unknown>;
  rates?: { monthly: number; from: string; gazetted: boolean }[];
}

/** Latest survey year on OpenDOSM, or null when it can't be reached. */
const online = (name: string) => openDosm(name).then(latestYear, () => null);
const [wages, households] = await Promise.all([online(WAGES), online(HOUSEHOLD_INCOME)]);
const newest: Record<string, number | null> = { 'wages.json': wages, 'income-groups.json': households, 'poverty.json': households };

const due: { name: string; why: string[]; file: DataFile }[] = [];
const names = (await readdir(DIR)).filter((n) => n.endsWith('.json')).sort();

console.log(`${'File'.padEnd(26)}${'Year'.padEnd(7)}${'Checked'.padEnd(13)}${'Next check'.padEnd(13)}Status`);
for (const name of names) {
  const file: DataFile = JSON.parse(await readFile(new URL(name, DIR), 'utf8'));
  const { source, update } = file;
  const year = source.year ?? Object.keys(file.years ?? {}).at(-1) ?? '';
  const why: string[] = [];
  if (update.nextCheck <= today) why.push('its next check date has come');
  const latest = newest[name];
  if (latest && source.year && latest > source.year) why.push(`DOSM has ${latest} figures`);
  if (file.years && !file.years[today.slice(0, 4)]) why.push(`no table for ${today.slice(0, 4)}`);
  const late = file.rates?.find((r) => !r.gazetted && r.from <= today);
  if (late) why.push(`RM${late.monthly} was due from ${late.from} but isn't marked as gazetted`);
  if (!source.verified) why.push('figures not matched with the published report yet');
  if (why.length) due.push({ name, why, file });
  console.log(`${name.padEnd(26)}${String(year).padEnd(7)}${source.checkedOn.padEnd(13)}${update.nextCheck.padEnd(13)}${why.length ? 'DUE' : 'ok'}`);
}

if (wages === null || households === null) console.log("\nCouldn't reach OpenDOSM, so newer DOSM surveys weren't checked.");
for (const { name, why, file } of due) {
  console.log(`\nsrc/data/${name}: ${why.join('; ')}\n  When: ${file.update.when}`);
  file.update.steps.forEach((step, i) => console.log(`  ${i + 1}. ${step}`));
}
if (!due.length) console.log('\nNothing is due.');
