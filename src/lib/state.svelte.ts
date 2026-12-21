// The page's state. Everything stays in this browser tab: the only thing kept
// is the language choice (in localStorage). Share makes an image on the device
// and offers a plain link to the site, which carries none of the user's numbers.

import basicSavings from '../data/epf-basic-savings.json';
import hies from '../data/hies.json';
import minimumWage from '../data/minimum-wage.json';
import groups from '../data/income-groups.json';
import wages from '../data/wages.json';
import {
  ageGroupFor,
  basicSavingsFor,
  incomeGroup,
  lognormalSigma,
  outOf100,
  parseRinggit,
  shareBelow,
  topPercent,
  verdictLevel,
} from './calc';
import { en, type Messages } from './i18n/en';
import { ms } from './i18n/ms';

export type Lang = 'en' | 'ms';
export type AgeGroupInfo = (typeof wages.ageGroups)[number];

const LANG_KEY = 'okaytak.lang';
const DEFAULTS = { salary: '3500', age: '30' };

function storedLang(): Lang | null {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === 'en' || v === 'ms' ? v : null;
  } catch {
    return null;
  }
}

function browserLang(): Lang {
  return navigator.language?.toLowerCase().startsWith('ms') ? 'ms' : 'en';
}

function randomNormal(): number {
  // Sum of uniforms: close enough to normal for a sample profile.
  return (Math.random() + Math.random() + Math.random() - 1.5) * 2;
}

class AppState {
  lang = $state<Lang>('en');
  salaryText = $state(DEFAULTS.salary);
  ageText = $state(DEFAULTS.age);
  // Optional and sensitive: starts empty and is never put in share links.
  epfText = $state('');
  /** Phones only: the form folds to a one-line summary. Not saved anywhere. */
  formCollapsed = $state(false);
  /** The privacy popup, opened from the form and the footer. */
  privacyOpen = $state(false);
  /** The share popup, opened from the header. */
  shareOpen = $state(false);

  t: Messages = $derived(this.lang === 'ms' ? ms : en);

  salary = $derived(parseRinggit(this.salaryText));
  age = $derived(Math.min(120, parseRinggit(this.ageText)));
  hasSalary = $derived(this.salary > 0);
  hasAge = $derived(this.age > 0);

  salaryShare = $derived(shareBelow(this.salary, wages.median, wages.mean));
  salaryOutOf100 = $derived(outOf100(this.salaryShare));
  salaryTop = $derived(topPercent(this.salaryShare));

  /** The DOSM age group for the age entered; null if no age, or outside 15 to 64. */
  ageGroup: AgeGroupInfo | null = $derived(this.hasAge ? ageGroupFor(this.age, wages.ageGroups) : null);
  ageShare = $derived(this.ageGroup ? shareBelow(this.salary, this.ageGroup.median, this.ageGroup.mean) : 0);
  ageOutOf100 = $derived(outOf100(this.ageShare));
  ageTop = $derived(topPercent(this.ageShare));

  /**
   * The verdict word compares with people the same age when an age group is
   * known (fairer for young workers), otherwise with all workers.
   */
  verdict = $derived(verdictLevel(this.ageGroup ? this.ageOutOf100 : this.salaryOutOf100));
  /** Under 40 and in the bottom two levels: pay usually still rises from here. */
  verdictRising = $derived(this.hasAge && this.age < 40 && (this.verdict === 'getting' || this.verdict === 'early'));

  /**
   * The group a household would be in if this salary were its only income.
   * Not the user's group: B40/M40/T20 depend on the whole household's income.
   */
  soleEarnerGroup = $derived(this.hasSalary ? incomeGroup(this.salary, groups) : null);

  /** Akaun Persaraan balance, compared with KWSP's Basic Savings level for the user's age. */
  epf = $derived(parseRinggit(this.epfText));
  hasEpf = $derived(this.epf > 0);
  epfTarget = $derived(this.hasAge ? basicSavingsFor(this.age, basicSavings.byAge) : null);


  init() {
    this.lang = storedLang() ?? browserLang();
  }

  setLang(lang: Lang) {
    this.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Private mode or storage blocked: the choice just won't be remembered.
    }
  }

  reset() {
    this.salaryText = DEFAULTS.salary;
    this.ageText = DEFAULTS.age;
    this.epfText = '';
  }

  /** A plausible random Malaysian: an age group, and a salary drawn from that age group. */
  randomize() {
    const g = wages.ageGroups[1 + Math.floor(Math.random() * (wages.ageGroups.length - 2))];
    const age = g.from + Math.floor(Math.random() * (g.to - g.from + 1));
    const salary = g.median * Math.exp(lognormalSigma(g.median, g.mean) * randomNormal());
    this.ageText = String(age);
    this.salaryText = String(Math.round(salary / 50) * 50);
    // EPF balance spread around the Basic Savings target for that age, set so
    // about 4 in 10 land above it (KWSP reports roughly 40% of members do).
    const target = basicSavingsFor(age, basicSavings.byAge);
    this.epfText = target ? String(Math.round((target * Math.exp(-0.2 + 0.8 * randomNormal())) / 100) * 100) : '';
  }

  /** The site's own address, with nothing about the user in it: Share's link is for inviting others. */
  siteUrl(): string {
    return `${location.origin}${location.pathname}`;
  }
}

export const app = new AppState();
export { basicSavings, groups, hies, minimumWage, wages };
