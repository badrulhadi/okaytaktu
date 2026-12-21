import type { IncomeGroup, VerdictLevel } from '../calc';

export const en = {
  htmlLang: 'en',
  pageTitle: 'OkayTak? Where’s your pay at in Malaysia',
  tagline: 'Where’s your pay at in Malaysia',
  languageGroup: 'Language',
  sources: 'Sources',
  share: 'Share',
  shareCopied: 'Link copied',
  shareNote: 'The link holds your age and salary (not your EPF balance). Only people you send it to will see them.',

  headline: 'Are you doing okay?',
  headlineAnswer: 'Let’s see.',
  lede: 'See how your pay compares with other Malaysians and check your EPF savings, using official DOSM and KWSP data.',
  privacy: 'Your numbers stay on your device. How?',
  privacyTitle: 'Your data stays with you',
  privacyFooter: 'Privacy',
  privacyClose: 'Close',
  privacyPoints: [
    {
      title: 'Worked out on your device.',
      body: 'The comparisons are calculated in your browser. Your age, salary and EPF balance are never sent to a server: this site doesn’t have one to send them to.',
    },
    {
      title: 'The data comes with the page.',
      body: 'DOSM and KWSP figures are packed into the page when it loads. Nothing is looked up while you type.',
    },
    {
      title: 'Nothing is saved.',
      body: 'We don’t store what you type. Close the tab and it’s gone. The only thing remembered is your language choice.',
    },
    { title: 'No tracking.', body: 'No analytics, ads, cookies or third-party scripts.' },
    {
      title: 'Sharing is your choice.',
      body: 'The Share link holds your age and salary, never your EPF balance. They sit after the “#” in the link, a part browsers don’t send to the website. Only people you send it to can see them.',
    },
  ],
  privacyCheck: 'Want to check? Turn off your internet after the page loads. Everything still works.',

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
  ageNone: 'Add your age to compare with people your age.',
  ageOutOfRange: 'DOSM salary data covers ages 15 to 64 only.',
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

  epf: 'EPF Akaun Persaraan',
  epfHelp: 'Optional. Your Akaun Persaraan balance in the KWSP app, not your total savings.',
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

  sourcesTitle: 'Data sources',
  sourcesBody: (hiesYear: number, salaryYear: number) =>
    `Salaries & Wages Survey ${salaryYear} (full-time employees who are Malaysian citizens) and Household Income Survey ${hiesYear}, Department of Statistics Malaysia. Ranks are estimates based on each survey’s published figures: a guide, not an official rank.`,
  provisional: 'Still being checked against the DOSM reports:',
  provisionalSalary: 'salary median and mean',
  provisionalGroups: 'B40/M40/T20 cut-offs',
  epfSource: (year: number) => `Basic Savings ${year}: Employees Provident Fund (KWSP).`,
  minWageSource: 'Minimum wage: Minimum Wages Order 2024; June 2027 rise announced in Budget 2027.',
  adviceTitle: 'Not financial advice',
  adviceBody: 'Just perspective. Comparison steals joy; data is the antidote.',
};

export type Messages = typeof en;
