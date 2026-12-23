import type { BmiCategory, IncomeGroup, Sex, VerdictLevel } from '../calc';

export const en = {
  htmlLang: 'en',
  pageTitle: 'OkayTak? Where do you stand in Malaysia?',
  tagline: 'Where do you stand in Malaysia?',
  languageGroup: 'Language',
  sources: 'Sources',
  share: 'Share',
  shareTitle: 'Share your result',
  shareIntro: 'Pick what goes on the image. It’s made on your device; only you decide where it goes.',
  shareSalary: 'My salary rank',
  shareAge: 'My rank for my age',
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
  privacyClose: 'Close',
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
    top: 'Power lah.',
    well: 'Steady lah.',
    middle: 'Okay lah.',
    getting: 'Getting there.',
    early: 'Slowly, slowly.',
  } as Record<VerdictLevel, string>,
  verdictNone: 'Jom check.',
  verdictRising: 'Pay usually keeps rising until your early 40s.',
  verdictSummary: (n: number, age: { n: number; label: string } | null) => {
    const parts = [`${n} in 100 Malaysian employees`];
    if (age) parts.push(`${age.n} in 100 aged ${age.label}`);
    const list = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0];
    return `You out-earn ${list}.`;
  },
  verdictEmpty: 'Enter your salary to see where you stand.',
  verdictNeed: 'Enter your age and salary to see where you stand.',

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
  t20Range: (from: string) => `${from}+`,
  b40Range: (below: string) => `under ${below}`,

  factsKicker: 'Malaysia in numbers',
  factSalary: 'Monthly salary',
  factSalaryNote: 'Half of Malaysian employees earn less than this, half earn more.',
  factHousehold: 'Monthly household income',
  factHouseholdNote: 'All earners in a home added together. Half of households have less than this.',
  factGap: 'Women vs men',
  factGapValue: (pct: number) => `${pct}% less`,
  factGapNote: (women: string, men: string) => `Half of women employees earn less than ${women}; for men it’s ${men}.`,
  factMinWage: 'Minimum wage',
  factMinWageNote: 'The lowest monthly pay an employer can legally give.',
  factMinWageNext: (amount: string, when: string) => `Rising to ${amount} from ${when} (Budget 2027; smaller firms exempt for now).`,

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
  epfNeedAge: 'Enter your age (18 to 60) to see your Basic Savings target.',
  epfOutOfRange: 'KWSP sets Basic Savings targets for ages 18 to 60 only.',

  healthTitle: 'Your health',
  healthNote: 'Separate from your pay results above.',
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
  heightLine: (sex: Sex, avg: string) =>
    `Malaysian ${sex === 'male' ? 'men' : 'women'} aged 18 to 59 averaged ${avg} cm when last measured nationally.`,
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
  bmiNote:
    'Uses the Ministry of Health cut-offs (18.5, 23 and 27.5). BMI is a rough screen, not a diagnosis: it doesn’t account for muscle, and doesn’t apply in pregnancy.',

  healthFactsKicker: 'Malaysia’s health in numbers',
  factDiabetes: 'Diabetes',
  factDiabetesNote: 'of adults have it. About 2 in 5 of them don’t know.',
  factPressure: 'High blood pressure',
  factPressureNote: 'of adults have it. About 2 in 5 of them don’t know.',
  factWeight: 'Overweight or obese',
  factWeightNote: (before: string) => `of adults have a BMI of 25 or more, up from ${before} in 2011.`,
  factSleep: 'Not enough sleep',
  factSleepNote: 'of adults sleep less than 7 hours a day.',

  sourcesTitle: 'Data sources',
  sourcesBody: (hiesYear: number, salaryYear: number) =>
    `Salaries & Wages Survey ${salaryYear} (full-time employees who are Malaysian citizens) and Household Income Survey ${hiesYear}, Department of Statistics Malaysia. Ranks are estimates based on each survey’s published figures: a guide, not an official rank.`,
  provisional: 'Still being checked against the DOSM reports:',
  provisionalSalary: 'salary median and mean',
  provisionalGroups: 'B40/M40/T20 cut-offs',
  epfSource: (year: number) => `Basic Savings ${year}: Employees Provident Fund (KWSP).`,
  minWageSource: 'Minimum wage: Minimum Wages Order 2024; June 2027 rise announced in Budget 2027.',
  heightSource: (year: number) =>
    `Height: Malaysian Adult Nutrition Survey ${year}, Ministry of Health. The report gives averages only, so height ranks assume a typical spread (7 cm for men, 6 cm for women).`,
  bmiSource: (year: number) => `BMI ${year}: estimates for Malaysia by NCD Risk Factor Collaboration (NCD-RisC).`,
  healthSource: (year: number) => `Health figures: National Health and Morbidity Survey ${year}, Ministry of Health.`,
  adviceTitle: 'Not financial or medical advice',
  adviceBody: 'Just perspective. Comparison steals joy; data is the antidote.',
};

export type Messages = typeof en;
