# CLAUDE.md

This file gives guidance for working with code in this repository.

OkayTak? compares a user's monthly salary with other Malaysians (overall and by age group) using official DOSM data, and an optional EPF balance with KWSP's Basic Savings target. It also compares height and BMI, and sums up pay, savings and health in one overall result. English and Bahasa Malaysia. Front end only: Vite, Svelte 5 (runes), TypeScript, plain CSS, Vitest.

## Commands

```bash
npm run dev                         # dev server, http://localhost:5173
npm test                            # Vitest, runs once
npx vitest run -t "peak"            # run tests whose name matches
npm run check                       # svelte-check + tsc for node config
npm run build                       # static site in dist/
npm run data                        # refetch DOSM data into src/data/
```

`.claude/launch.json` has an `okaytak-dev` preview config (port 5173, strict).

Deployed to Cloudflare Pages (https://okaytaktu.pages.dev), which builds from GitHub on push to `main` with `npm run check && npm test && npm run build` and publishes `dist/` (settings are in the README; Node is pinned in `.node-version`). `public/_headers` sets a strict Content-Security-Policy: no inline scripts, no `style="..."` in markup (Svelte `style:` directives are fine), and no outside connections except Cloudflare Web Analytics. The dev server doesn't apply it. `base: './'` in `vite.config.ts` keeps asset paths relative; don't use root-absolute paths for assets.

## Hard constraints

- **No backend, and no third-party requests at runtime except Cloudflare Web Analytics** (visit counts; Cloudflare injects the script at deploy, so it isn't in the code). DOSM data is bundled as JSON at build time; DOSM's CSVs send no CORS header, so the page can't call them anyway. The font is Plus Jakarta Sans, bundled via `@fontsource-variable/plus-jakarta-sans` (weights 200–800, so the heaviest is `font-weight: 800`; no `font-stretch`, the user dislikes wide type).
- **What the user types never leaves the tab.** The only thing in `localStorage` is the language (`okaytak.lang`). Share makes a PNG on a canvas in the browser (`ShareDialog` + `src/lib/shareImage.ts`) with only the parts the user ticks (overall word, pay and height ranks and EPF status on by default; salary amount and BMI off; height in cm and weight are never offered); the link it offers is the bare site address (`app.siteUrl()`), never with user numbers in it. Don't add other analytics, custom events, cookies, query-string params or storage of user input.
- **The privacy popup is a promise.** `PrivacyDialog` (opened from the form and the footer via `app.privacyOpen`) tells users their numbers never leave the device, visits are counted by Cloudflare without cookies, nothing they type is saved (only the language is remembered), and the page works offline once loaded. Any change that breaks one of these must also change `privacyPoints` in both languages, or not be made.
- **Both languages always.** All page text lives in `src/lib/i18n/en.ts`; `ms.ts` is typed `Messages = typeof en`, so a key added to one must be added to the other or `npm run check` fails. Some entries are functions that build sentences (e.g. `verdictCount`).

## Architecture

- **`src/lib/state.svelte.ts`** is the single source of truth: a class-based `$state` singleton `app` holding the raw form text (`salaryText`, `ageText`, `epfText`, `sex`, `heightText`, `weightText`, `lang`), UI flags (`formCollapsed`, `privacyOpen`, `sourcesOpen`, `shareOpen`) and every derived result (`salaryTop`, `ageTop`, `verdict`, `verdictRising`, `epfTarget`, `soleEarnerGroup`, `t` for the active dictionary, ...). Components read from `app` and bind form fields to it directly; there are no props between cards. Add new results here as `$derived`, not inside components.
- **`src/lib/calc.ts`** is pure maths and is what the tests cover. DOSM only publishes median and mean, so ranks come from a lognormal model: `sigma = sqrt(2 ln(mean/median))`, then a normal CDF (Abramowitz–Stegun). Every "Top x%" / "out-earn n in 100" is an estimate and the page says so.
- **Overall result** (`Verdict.svelte`): one word from three equal yes/no checks (`app.checks`): pay (`payOkay`: out-earns at least `PAY_OKAY_FROM` in 100 people the same age, or reaches the average household poverty line; never below the minimum wage), savings (EPF at or above Basic Savings; skipped without a balance or over 60) and health (BMI in the normal range). `verdictLevel` in `calc.ts` turns the count into all / half / few. The rules are in a popup (`Popup.svelte`, shared with `PrivacyDialog` and `SourcesDialog`), not in the band. It's a count, never a weighted score, and height isn't a check. The share image shows the word only, because a count makes the BMI check easier to work out (the word can still hint at it).
- **Age card:** shows the middle half (25th–75th percentile, `middleHalf`) of the user's age group from the same lognormal model, and "you earn like a typical X-year-old" via `closestAgeGroup`, which only considers ages up to the pay peak (pay falls after 40–44, so later groups would be misleading).
- **Salary card:** 100 dots in 5 rows of 20, lowest earners in the bottom row, highest in the top, with "Top 20%"/"Bottom 20%" row labels on the left (they wrap to two lines under 480px so the dots keep their size).
- **Form rules:** every field is required except EPF. Accepted ranges are `LIMITS` in `calc.ts`; `app.valid` and `app.formValid` apply them. A field that isn't valid gives 0 (`salary`, `age`, `height`, ...), and its cards show a prompt. `IncomeForm` shows a message on leaving a field, never while typing. Share's image needs `formValid`.
- **Height and BMI** (`HeightCard`, `BmiCard`) sit in the same grid as pay and savings. BMI is sensitive: off by default on the share image, show the Ministry of Health range (18.5/23/27.5) and the national bands, never a rank, and call a result outside the range "worth a look". The national bands and NHMS figure use the WHO's 25/30, so always state the BMI number.
- **Layout** (`App.svelte`): a form panel (`aside#form-panel`, sticky on desktop) beside a results column (`main#results`): overall result band, then a 2-column grid (salary, age, EPF, BMI, height, groups) with the facts card (pay and health figures) full width. Below 1100px the grid is one column; below 760px the form goes on top and can collapse to a summary (`formCollapsed`). Phones (≤760px form, ≤600px cards) use smaller type and padding: form h1 22px, `.big` 28px, verdict word 26px, card padding 16px. There is no pinned result bar; it was removed.
- **Styling:** colour variables and shared card classes (`.card`, `.kicker`, `.big`, `.who`, `.line`, `.note`) are in `src/app.css`; component styles are scoped. Palette is navy/cream/yellow/orange, with sand, lilac and rust as accents.

## Data

| File | Source | Updated by |
|---|---|---|
| `src/data/hies.json` | Household Income Survey (used only in tests now; median, mean, Gini and poverty rate are fetched but not shown) | `npm run data` |
| `src/data/wages.json` | Salaries & Wages Survey: national, 10 age groups (15–64), men and women | `npm run data` |
| `src/data/income-groups.json` | B40/M40/T20 cut-offs | by hand |
| `src/data/poverty.json` | Average Poverty Line Income 2024 (RM2,705), a household figure: never call a person poor by it | by hand |
| `src/data/minimum-wage.json` | Current minimum wage and the next announced rate (RM2,000 from June 2027, not yet gazetted) | by hand |
| `src/data/epf-basic-savings.json` | KWSP Basic Savings by age (18–60), current year, from the i-Invest page (not the RIA press release's Table 1, which is the 2030 end state) | by hand each January (level at 60: RM270k in 2026, +RM30k a year to RM390k in 2030); kwsp.gov.my returns 403 to scripts |
| `src/data/body.json` | Mean height by sex (Ministry of Health, MANS 2014, Table 9.2; spread of 7/6 cm is assumed) and BMI bands by sex (NCD-RisC 2024) | by hand |
| `src/data/health.json` | NHMS 2023 fact sheet: diabetes, blood pressure, overweight | by hand |

`scripts/fetch-dosm.mjs` pulls OpenDOSM CSVs from `storage.dosm.gov.my` and throws if the overall row or the age groups are missing. The optional EPF balance (Akaun Persaraan, not total EPF) is compared with Basic Savings for the exact age, and is only on the share image if the user ticks it. Each JSON has a `verified` flag; while `false`, the sources popup (`SourcesDialog`) says that figure is still being checked. B40/M40/T20 are household-income groups, so they're shown only as an explainer ("if your salary were your household's only income"), never as a rank.
