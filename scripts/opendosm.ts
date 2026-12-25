// Reads OpenDOSM's CSV files. Used by the data scripts only, never by the page.

export type Row = Record<string, string>;

export const WAGES = 'labour/wages_age';
export const HOUSEHOLD_INCOME = 'hies/hh_income';

export async function openDosm(name: string): Promise<Row[]> {
  const res = await fetch(`https://storage.dosm.gov.my/${name}.csv`, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${name}.csv: HTTP ${res.status}`);
  const [head, ...lines] = (await res.text()).trim().split(/\r?\n/);
  const keys = head.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((v, i) => [keys[i], v])));
}

export const year = (date: string) => Number(date.slice(0, 4));
export const latestYear = (rows: Row[]) => Math.max(...rows.map((r) => year(r.date)));
