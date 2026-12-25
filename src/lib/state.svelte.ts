// The page's state. Everything stays in this browser tab: the only thing kept
// is the language choice (in localStorage). Share makes an image on the device
// and offers a plain link to the site, which carries none of the user's numbers.

import body from '../data/body.json';
import basicSavings from '../data/epf-basic-savings.json';
import health from '../data/health.json';
import minimumWage from '../data/minimum-wage.json';
import groups from '../data/income-groups.json';
import poverty from '../data/poverty.json';
import wages from '../data/wages.json';
import {
  ageGroupFor,
  basicSavingsFor,
  bmi,
  bmiBandIndex,
  bmiCategory,
  heightShareBelow,
  incomeGroup,
  inRange,
  LIMITS,
  lognormalSigma,
  normalWeightRange,
  outOf100,
  parseHeight,
  parseMeasure,
  parseRinggit,
  payOkay,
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

// A sample person, so the page opens with results. Reset goes back to it.
const DEFAULTS = { salary: '3500', age: '30', sex: 'male' as Sex, height: '167', weight: '62' };

/** What the overall result looks at. */
export type CheckKey = 'pay' | 'savings' | 'health';

/** Every field with a rule. All are required except EPF: not everyone has it. */
export type Field = 'age' | 'height' | 'weight' | 'salary' | 'epf';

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
  // The only optional field (government pensioners may have no EPF): starts empty.
  epfText = $state('');
  // Sensitive: BMI is only on the share image if the user ticks it, and weight never is.
  sex = $state<Sex>(DEFAULTS.sex);
  heightText = $state(DEFAULTS.height);
  weightText = $state(DEFAULTS.weight);
  /** Phones only: the form folds to a one-line summary. Not saved anywhere. */
  formCollapsed = $state(false);
  /** The privacy popup, opened from the form and the footer. */
  privacyOpen = $state(false);
  /** The data sources popup, opened from the header and the footer. */
  sourcesOpen = $state(false);
  /** The share popup, opened from the header. */
  shareOpen = $state(false);

  t: Messages = $derived(this.lang === 'ms' ? ms : en);

  /** Which fields hold an acceptable value. An empty EPF field is fine. */
  valid: Record<Field, boolean> = $derived({
    age: inRange(this.ageText, parseRinggit(this.ageText), LIMITS.age),
    height: inRange(this.heightText, parseHeight(this.heightText), LIMITS.height),
    weight: inRange(this.weightText, parseMeasure(this.weightText), LIMITS.weight),
    salary: inRange(this.salaryText, parseRinggit(this.salaryText), LIMITS.salary),
    epf: this.epfText.trim() === '' || inRange(this.epfText, parseRinggit(this.epfText), LIMITS.epf),
  });
  formValid = $derived(Object.values(this.valid).every(Boolean));

  // Values are 0 while their field is not valid, so nothing is worked out from a typing slip.
  hasSalary = $derived(this.valid.salary);
  hasAge = $derived(this.valid.age);
  salary = $derived(this.hasSalary ? parseRinggit(this.salaryText) : 0);
  age = $derived(this.hasAge ? parseRinggit(this.ageText) : 0);

  salaryShare = $derived(shareBelow(this.salary, wages.median, wages.mean));
  salaryOutOf100 = $derived(outOf100(this.salaryShare));
  salaryTop = $derived(topPercent(this.salaryShare));

  /** The DOSM age group for the age entered; null while the age is not valid. */
  ageGroup: AgeGroupInfo | null = $derived(this.hasAge ? ageGroupFor(this.age, wages.ageGroups) : null);
  ageShare = $derived(this.ageGroup ? shareBelow(this.salary, this.ageGroup.median, this.ageGroup.mean) : 0);
  ageOutOf100 = $derived(outOf100(this.ageShare));
  ageTop = $derived(topPercent(this.ageShare));

  /**
   * The group a household would be in if this salary were its only income.
   * Not the user's group: B40/M40/T20 depend on the whole household's income.
   */
  soleEarnerGroup = $derived(this.hasSalary ? incomeGroup(this.salary, groups) : null);

  /** As above: a household living on this salary alone would be under the average poverty line. */
  soleEarnerPoor = $derived(this.hasSalary && this.salary < poverty.line);

  /** Akaun Persaraan balance, compared with KWSP's Basic Savings level for the user's age. */
  hasEpf = $derived(this.valid.epf && this.epfText.trim() !== '');
  epf = $derived(this.hasEpf ? parseRinggit(this.epfText) : 0);
  epfTarget = $derived(this.hasAge ? basicSavingsFor(this.age, basicSavings.byAge) : null);

  // ---- Height and BMI ----
  height = $derived(this.valid.height ? parseHeight(this.heightText) : 0);
  weight = $derived(this.valid.weight ? parseMeasure(this.weightText) : 0);
  /** Average height for the user's sex; null while the height is not valid. */
  heightStats = $derived(this.height ? body.height[this.sex] : null);
  heightOutOf100 = $derived(
    this.heightStats ? outOf100(heightShareBelow(this.height, this.heightStats.mean, this.heightStats.sd)) : 0,
  );
  /** 0 while height or weight is not valid. */
  bmiValue = $derived(bmi(this.height, this.weight));
  bmiCat = $derived(bmiCategory(this.bmiValue));
  normalWeight = $derived(this.height ? normalWeightRange(this.height) : null);
  /** How BMI is spread among adults of the user's sex. */
  bmiBands: BmiBand[] = $derived(body.bmi[this.sex]);
  bmiBand = $derived(this.bmiValue ? bmiBandIndex(this.bmiValue, this.bmiBands) : -1);

  // ---- Overall result: three yes/no checks that count equally. Height isn't one. ----
  /** EPF is optional, so savings only count with a balance and a target (ages 18 to 60). */
  countsSavings = $derived(this.hasEpf && this.epfTarget !== null);
  payOkay = $derived(payOkay(this.salary, this.ageOutOf100, minimumWage.monthly, poverty.line));
  checks: { key: CheckKey; okay: boolean }[] = $derived([
    { key: 'pay' as const, okay: this.payOkay },
    ...(this.countsSavings ? [{ key: 'savings' as const, okay: this.epf >= (this.epfTarget ?? 0) }] : []),
    { key: 'health' as const, okay: this.bmiCat === 'normal' },
  ]);
  hasVerdict = $derived(this.hasSalary && this.hasAge && this.bmiValue > 0);
  verdict = $derived(verdictLevel(this.checks.map((c) => c.okay)));
  /** Under 40 with pay not yet okay: pay usually still rises from here. */
  verdictRising = $derived(this.age < 40 && !this.payOkay);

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
    this.sex = DEFAULTS.sex;
    this.heightText = DEFAULTS.height;
    this.weightText = DEFAULTS.weight;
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

  /** The site's own address, with nothing about the user in it: Share's link is for inviting others. */
  siteUrl(): string {
    return `${location.origin}${location.pathname}`;
  }
}

export const app = new AppState();
export { basicSavings, body, groups, health, minimumWage, poverty, wages };
