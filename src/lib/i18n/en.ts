import type { SourceId } from '../../data';
import type { BmiCategory, BmiCutoffs, IncomeGroup, Sex, VerdictLevel } from '../calc';

/** The figures the "How is this worked out?" popup quotes. */
export interface VerdictRules {
  /** Pay is okay when it out-earns this many in 100 people the same age... */
  rank: number;
  /** ...or reaches this poverty line, but never below this minimum wage. */
  line: string;
  min: string;
  /** Adds the note for people under 40 whose pay isn't okay yet. */
  rising: boolean;
  /** Oldest age with a Basic Savings target. */
  epfUntil: number;
  bmi: BmiCutoffs;
}

export const en = {
  htmlLang: 'en',
  pageTitle: 'OkayTak? Where do you stand in Malaysia?',
  tagline: 'Where do you stand in Malaysia?',
  languageGroup: 'Language',
  sources: 'Sources',
  share: 'Share',
  shareTitle: 'Share your result',
  shareIntro: 'Pick what goes on the image. It’s made on your device; only you decide where it goes.',
  shareOverall: 'My overall result',
  shareSalary: 'My salary rank',
  shareAge: 'My salary rank for my age',
  shareEpf: 'EPF above or below target',
  shareEpfNeed: 'Enter your EPF balance to include this',
  shareHeight: 'My height rank',
  shareBmi: 'Show my BMI',
  shareAmount: 'Show my salary amount',
  sharePreview: 'Preview of the image you will share',
  shareSave: 'Save image',
  shareCopied: 'Link copied',
  shareSavedCopied: 'Image saved and link copied. Paste the link with the image.',
  shareLinkNote: 'The link is just the site address, for others to try. None of your numbers are in it.',
  shareNeedForm: 'Complete the form to make a result image. You can still share the link.',
  shareText: 'Where do you stand in Malaysia? Try OkayTak?',
  imgSalary: 'My salary, among Malaysian employees',
  imgSalaryAge: (label: string) => `My salary, among ${label}-year-olds`,
  /** Label when the amount is shown without the rank. */
  imgSalaryOnly: 'My monthly salary',
  imgAmount: (amount: string) => `${amount} a month`,
  imgEpfAbove: 'Above my EPF Basic Savings target',
  imgEpfBelow: 'Below my EPF Basic Savings target',
  imgEpfFor: (age: number) => `for age ${age}`,
  imgHeight: (sex: Sex) => `Malaysian ${sex === 'male' ? 'men' : 'women'} are shorter than me`,
  /** Names only the surveys behind what is on the image; none for EPF or BMI alone. */
  imgFooter: (sources: string[]) =>
    sources.length ? `Estimates from ${sources.join(' and ')} data. Try yours at` : 'Try yours at',

  headline: 'Are you doing okay?',
  headlineAnswer: 'Let’s see.',
  lede: 'See how your pay, EPF savings, height and BMI compare, using Malaysian data from DOSM, KWSP and the Ministry of Health.',
  privacy: 'Your numbers stay on your device. How?',
  privacyTitle: 'Your numbers stay with you',
  privacyFooter: 'Privacy',
  close: 'Close',
  privacyPoints: [
    {
      title: 'Worked out on your device.',
      body: 'The comparisons are calculated in your browser. What you type, including your salary, EPF balance, height and weight, is never sent to a server: this site doesn’t have one to send them to.',
    },
    {
      title: 'The data comes with the page.',
      body: 'All the comparison figures are packed into the page when it loads. Nothing is looked up while you type.',
    },
    {
      title: 'Nothing is saved.',
      body: 'We don’t store what you type. Close the tab and it’s gone. The only thing remembered is your language choice.',
    },
    {
      title: 'We count visits, without cookies.',
      body: 'Cloudflare counts page views for us: the page, the site that brought you here, your country, browser and device type, and how fast the page loads. No ads, no cookies, and never the numbers you type.',
    },
    {
      title: 'Sharing is your choice.',
      body: 'Share makes an image on your device with only the parts you tick, and nothing is uploaded to make it. The link you can copy is just the site address: none of your numbers are in it.',
    },
  ],
  privacyCheck: 'Want to check? Turn off your internet after the page loads. Everything still works.',

  errRange: (field: string, min: string, max: string) => `${field} must be from ${min} to ${max}.`,
  errEmpty: (field: string) => `Enter your ${field.toLowerCase()}.`,
  errEpf: (max: string) => `Enter a balance up to ${max}, or leave it empty.`,
  reset: 'Reset',
  formDone: 'Done',
  formEdit: 'Edit',
  formEmpty: 'Enter your details',
  summaryAge: (n: number) => `Age ${n}`,
  summarySalary: (amount: string) => `${amount} a month`,
  summaryEpf: (amount: string) => `EPF ${amount}`,
  salary: 'Monthly Salary',
  salaryHelp: 'Gross, before EPF and tax.',
  age: 'Age',
  random: 'Try a random Malaysian',

  verdict: {
    all: 'Power lah.',
    half: 'Okay lah.',
    few: 'Hang in there.',
  } as Record<VerdictLevel, string>,
  verdictNone: 'Jom check.',
  verdictCount: (okay: number, all: number) => `${okay} of ${all} okay.`,
  checks: { pay: 'Pay', savings: 'Savings', health: 'Health' },
  checkOkay: 'okay',
  checkLook: 'worth a look',
  checkAddEpf: 'add your EPF to include',
  verdictHow: 'How is this worked out?',
  verdictPoints: ({ rank, line, min, rising, epfUntil, bmi }: VerdictRules) => [
    {
      title: 'Pay.',
      body:
        `Okay if you out-earn at least ${rank} in 100 people your age, or earn ${line} or more, the average household poverty line. Never okay below the ${min} minimum wage.` +
        (rising ? ' Pay usually keeps rising until your early 40s.' : ''),
    },
    {
      title: 'Savings.',
      body: `Okay if your EPF Akaun Persaraan has reached KWSP’s Basic Savings for your age. Not counted if you leave it empty or are over ${epfUntil}.`,
    },
    { title: 'Health.', body: `Okay if your BMI is in the Ministry of Health’s normal range, from ${bmi.normal} to below ${bmi.over}.` },
  ],
  verdictNote: 'A quick guide, not a full picture of your wellbeing.',
  verdictEmpty: 'Enter your salary to see where you stand.',
  verdictNeed: 'Complete the form to see your overall result.',

  top: (top: string) => `Top ${top}%`,
  you: 'You',
  earnLess: 'Earn less',
  earnMore: 'Earn more',
  rowTop: 'Top 20%',
  rowBottom: 'Bottom 20%',

  salaryKicker: 'Your salary',
  salaryWho: 'of Malaysian employees',
  salaryScope: 'Full-time employees who are Malaysian citizens.',
  salaryLine: (r: string, median: string) => `Half of Malaysian employees earn under ${median}. You earn ${r}× that.`,
  dotsLabel: (n: number) => `${n} of 100 Malaysian employees earn less than you`,

  ageKicker: 'Your age group',
  ageWho: (label: string) => `of ${label}-year-olds`,
  ageNone: 'Enter your age to compare with people your age.',
  ageTypical: 'Midpoint',
  ageMiddleFromMin: (label: string, min: string, high: string) =>
    `Half of ${label}-year-olds earn between about the minimum wage (${min}) and ${high}. A quarter earn more.`,
  ageMiddle: (label: string, low: string, high: string) =>
    `Half of ${label}-year-olds earn between ${low} and ${high}. A quarter earn less, a quarter earn more.`,
  ageLike: (label: string) => `Your pay is close to the midpoint for ${label}-year-olds: half of them earn less.`,
  ageAboveAll: 'You earn more than the midpoint salary of every age group.',
  ageStripLabel: (label: string) => `Your salary among ${label}-year-olds`,

  groupsKicker: 'B40, M40 and T20',
  groupsBody: 'These groups use household income: everyone under one roof, added together. Not one salary.',
  soleEarner: (group: IncomeGroup) => `If your salary were your household’s only income: ${group}.`,
  soleEarnerPoor: (line: string) => `That would be below the average household poverty line of ${line}. The real line depends on family size and place.`,
  t20Range: (from: string) => `${from}+`,
  b40Range: (below: string) => `under ${below}`,

  factsKicker: 'Malaysia in numbers',
  factSalary: 'Monthly salary',
  factSalaryNote: 'Half of Malaysian employees earn less than this, half earn more.',
  factGap: 'Women vs men',
  factGapValue: (pct: number) => `${pct}% less`,
  factGapNote: (women: string, men: string) => `Half of women employees earn less than ${women}; for men it’s ${men}.`,
  factMinWage: 'Minimum wage',
  factMinWageNote: 'The lowest monthly pay an employer can legally give.',
  /** `remark` says where it was announced and any exception; may be empty. */
  factMinWageNext: (amount: string, when: string, remark: string) =>
    `Rising to ${amount} from ${when}${remark ? ` (${remark})` : ''}.`,

  epf: 'EPF Akaun Persaraan (optional)',
  epfHelp: 'Your balance in the KWSP app, not your total savings. Leave it empty if you have no EPF.',
  epfKicker: 'EPF Basic Savings',
  epfAboveTitle: 'Above target',
  epfBelowTitle: 'Below target',
  epfAhead: (amount: string) => `You're ${amount} ahead of the Basic Savings target for your age.`,
  epfShort: (amount: string) => `You're ${amount} short of the Basic Savings target for your age.`,
  epfYours: 'Your balance',
  epfTargetFor: (age: number) => `Target at age ${age}`,
  epfNeedBalance: 'Enter your Akaun Persaraan balance to see if you’re above or below it.',
  epfNeedAge: (from: number, to: number) => `Enter your age (${from} to ${to}) to see your Basic Savings target.`,
  epfOutOfRange: (from: number, to: number) => `KWSP sets Basic Savings targets for ages ${from} to ${to} only.`,

  sex: 'Sex',
  sexes: { male: 'Male', female: 'Female' } as Record<Sex, string>,
  height: 'Height',
  weight: 'Weight',
  summaryBody: (cm: number, kg: number) => `${cm} cm, ${kg} kg`,

  heightKicker: 'Your height',
  heightNeed: 'Enter your height to compare.',
  heightBig: (n: number) => `${n} in 100`,
  heightWho: (sex: Sex) => `Malaysian ${sex === 'male' ? 'men' : 'women'} are shorter than you`,
  heightAvg: 'Average',
  heightLine: (sex: Sex, avg: string, from: number, to: number) =>
    `Malaysian ${sex === 'male' ? 'men' : 'women'} aged ${from} to ${to} averaged ${avg} cm when last measured nationally.`,
  heightStripLabel: (cm: number, avg: string) => `Your height, ${cm} cm, against the average of ${avg} cm`,

  bmiKicker: 'Your BMI',
  bmiNeed: 'Enter your height and weight to see your BMI.',
  bmiCategories: {
    under: 'Underweight',
    normal: 'Normal range',
    over: 'Overweight',
    obese: 'Obese range',
  } as Record<BmiCategory, string>,
  bmiRange: (low: number, high: number) => `The normal range for your height is ${low} to ${high} kg.`,
  bmiBandsTitle: (sex: Sex) => `Malaysian ${sex === 'male' ? 'men' : 'women'} by BMI`,
  bmiBandLabel: (from: number, to: number | null) =>
    from === 0 ? `Under ${to}` : to === null ? `${from} and over` : `${from} to ${to}`,
  bmiNote: (c: BmiCutoffs) =>
    `Uses the Ministry of Health cut-offs (${c.normal}, ${c.over} and ${c.obese}). BMI is a rough screen, not a diagnosis: it doesn’t account for muscle, and doesn’t apply in pregnancy.`,

  factDiabetes: 'Diabetes',
  factPressure: 'High blood pressure',
  /** For both of the above. */
  factUnaware: (n: number) => `of adults have it. About ${n} in 5 of them don’t know.`,
  factWeight: 'Overweight or obese',
  factWeightNote: (before: string, year: number) => `of adults have a BMI of 25 or more, up from ${before} in ${year}.`,

  sourcesTitle: 'Data sources',
  sourcesShort: 'DOSM, KWSP, the Ministry of Health and NCD-RisC. Ranks are estimates.',
  sourcesAll: 'See all sources',
  sourcesNote: 'Ranks are estimates based on each survey’s published figures: a guide, not an official rank.',
  sourceTitles: {
    wages: 'Pay.',
    incomeGroups: 'B40, M40 and T20.',
    poverty: 'Poverty line.',
    minimumWage: 'Minimum wage.',
    epf: 'EPF.',
    height: 'Height.',
    bmi: 'BMI.',
    health: 'Health figures.',
  } as Record<SourceId, string>,
  sourceWageRise: (when: string, where: string) => `The ${when} rise was announced in ${where}.`,
  sourceHeightSpread: (men: number, women: number) =>
    `It gives averages only, so ranks assume a typical spread (${men} cm for men, ${women} cm for women).`,
  provisional: 'Still being checked against the full report.',
  adviceTitle: 'Not financial or medical advice',
  adviceBody: 'Just perspective. Comparison steals joy; data is the antidote.',
};

export type Messages = typeof en;
