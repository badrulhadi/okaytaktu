// The page's state. Everything stays in this browser tab: the only thing kept
// is the language choice (in localStorage). Share makes an image on the device
// and offers a plain link to the site, which carries none of the user's numbers.

import { tick } from 'svelte';
import body from '../data/body.json';
import basicSavings from '../data/epf-basic-savings.json';
import health from '../data/health.json';
import hies from '../data/hies.json';
import minimumWage from '../data/minimum-wage.json';
import groups from '../data/income-groups.json';
import wages from '../data/wages.json';
import {
  ageGroupFor,
  basicSavingsFor,
  bmi,
  bmiBandIndex,
  bmiCategory,
  heightShareBelow,
  incomeGroup,
  lognormalSigma,
  normalWeightRange,
  outOf100,
  parseHeight,
  parseMeasure,
  parseRinggit,
  shareBelow,
  topPercent,
  verdictLevel,
  type BmiBand,
  type Sex,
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
  // Optional and sensitive: start empty, and are never on the share image.
  sex = $state<Sex | null>(null);
  heightText = $state('');
  weightText = $state('');
  /** The form's fold-out section for sex, height and weight. */
  bodyOpen = $state(false);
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

  // ---- Health: its own section, never linked to salary or the verdict. ----
  height = $derived(parseHeight(this.heightText));
  weight = $derived(parseMeasure(this.weightText, 20, 350));
  /** Average height for the user's sex; null until sex and height are entered. */
  heightStats = $derived(this.sex && this.height ? body.height[this.sex] : null);
  heightOutOf100 = $derived(
    this.heightStats ? outOf100(heightShareBelow(this.height, this.heightStats.mean, this.heightStats.sd)) : 0,
  );
  /** Adult BMI ranges don't apply to children and teenagers. */
  isMinor = $derived(this.hasAge && this.age < 18);
  /** 0 until height and weight are entered. */
  bmiValue = $derived(bmi(this.height, this.weight));
  bmiCat = $derived(bmiCategory(this.bmiValue));
  normalWeight = $derived(this.height ? normalWeightRange(this.height) : null);
  /** How BMI is spread among adults of the user's sex; null until sex is chosen. */
  bmiBands: BmiBand[] | null = $derived(this.sex ? body.bmi[this.sex] : null);
  bmiBand = $derived(this.bmiBands && this.bmiValue ? bmiBandIndex(this.bmiValue, this.bmiBands) : -1);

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
    this.sex = null;
    this.heightText = '';
    this.weightText = '';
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

    // Body: a height around the average for the sex, and a BMI drawn from the national bands.
    const sex: Sex = Math.random() < 0.5 ? 'male' : 'female';
    const cm = Math.round(body.height[sex].mean + body.height[sex].sd * randomNormal());
    const bands: BmiBand[] = body.bmi[sex];
    let r = Math.random();
    const band = bands.find((b) => (r -= b.share) <= 0) ?? bands[1];
    const from = Math.max(band.from, 16);
    const value = from + Math.random() * ((band.to ?? 40) - from);
    this.sex = sex;
    this.heightText = String(cm);
    this.weightText = String(Math.round(value * (cm / 100) ** 2));
  }

  /** Opens the form's height and weight section, from the cards that need it. */
  async openBody() {
    this.formCollapsed = false;
    this.bodyOpen = true;
    await tick();
    document.getElementById('height')?.focus();
  }

  /** The site's own address, with nothing about the user in it: Share's link is for inviting others. */
  siteUrl(): string {
    return `${location.origin}${location.pathname}`;
  }
}

export const app = new AppState();
export { basicSavings, body, groups, health, hies, minimumWage, wages };
