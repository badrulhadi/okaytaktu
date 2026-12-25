# OkayTak?

"Okay tak?" is Malaysian for "okay or not?". OkayTak? shows how your monthly salary compares with other Malaysians, overall and with people your age, and whether your EPF savings are above or below KWSP's Basic Savings target. It also compares height and BMI, and sums up pay, savings and health in one overall result. It uses official data from the Department of Statistics Malaysia (DOSM) the Employees Provident Fund (KWSP) and the Ministry of Health, plus BMI estimates from NCD-RisC. English and Bahasa Malaysia.

| | English | Bahasa Malaysia |
|---|---|---|
| Page title (browser tab, search results, share previews) | OkayTak? Where do you stand in Malaysia? | OkayTak? Di mana kedudukan anda di Malaysia? |
| Tagline (beside the logo) | Where do you stand in Malaysia? | Di mana kedudukan anda di Malaysia? |
| Form headline | Are you doing okay? **Let’s see.** | Adakah anda okay? **Jom tengok.** |

The title, tagline and headline live in `src/lib/i18n/en.ts` and `ms.ts` (`pageTitle`, `tagline`, `headline`, `headlineAnswer`). The English title is also in `index.html`, for the first load and the link preview.

Front end only. Everything is calculated in the browser.

## What the page shows

### Form (left panel; on phones, at the top)

Every field is required except EPF, because some people have none (government pensioners, for example).

| Field | Accepted | Notes |
|---|---|---|
| Age | 18 to 64 | DOSM pay data stops at 64; the BMI ranges are for adults. The EPF target covers 18 to 60 |
| Sex | Male or Female | Used for the height and BMI comparisons |
| Height | 100 to 230 cm | Metres work too (1.67) |
| Weight | 25 to 300 kg | |
| Monthly Salary | RM100 to RM1,000,000 | Gross, before EPF and tax. Sen are ignored |
| EPF Akaun Persaraan | Empty, or RM0 to RM20,000,000 | Optional. Account 1 balance, not total savings |

The ranges are `LIMITS` in `src/lib/form.ts`. They are wide on purpose, to catch typing slips rather than unusual people. A message appears under a field when the user leaves it with a missing or out-of-range value, and goes as soon as it's fixed. While a field is wrong, the results that need it ask for it instead of guessing, **Done** goes to the first field to fix, and **Share** offers only the link.

The page opens with a sample person (age 30, male, 167 cm, 62 kg, RM3,500) so there is something to see.

- **Try a random Malaysian** picks an age group, then a salary from that group, and an EPF balance around the Basic Savings target for that age (about 4 in 10 come out above it, close to KWSP's reported share). It also fills in a sex, a height around the average and a BMI drawn from the national spread. **Reset** goes back to the sample person.
- **Privacy link** ("Your numbers stay on your device. How?") opens the privacy popup (see [Privacy](#privacy)).
- **On phones** the form can be collapsed with **Done** to a one-line summary ("Age 30 · RM3,500 a month · EPF RM19,000"). **Edit** opens it again.

### Results

| Part | What it shows |
|---|---|
| **Overall result** (yellow band) | A word, how many checks are okay ("2 of 3 okay."), and each check: pay, savings, health. See [Overall result](#overall-result). |
| **Your salary** | "Top x%" of Malaysian employees. A grid of 100 dots: the lowest earners in the bottom row, the highest in the top row, labelled "Top 20%" and "Bottom 20%". Your dot is orange. Then a note that the survey covers full-time employees who are Malaysian citizens, and "Half of Malaysian employees earn under RM2,940. You earn 1.2× that." |
| **Your age group** | "Top x%" of your 5-year age group. A strip showing the middle half of that group (25th to 75th percentile), its midpoint and your dot. "Half of 30–34-year-olds earn between RMa and RMb." If the model's lower edge would fall below the minimum wage (it does for 15–24 and 60–64), the range starts at the minimum wage instead: the model has no wage floor, but the survey covers only full-time employees. Then the age group whose midpoint is closest to your pay, counting only ages up to the pay peak (40–44), since pay falls after that. |
| **EPF Basic Savings** | Above or below the Basic Savings target for your exact age, by how much, with a bar. Without a balance it shows only the target. |
| **Your BMI** | BMI, its Ministry of Health range (cut-offs 18.5, 23 and 27.5), the normal weight range for your height, and how Malaysian men or women are spread across BMI bands with yours marked. Not ranked, on purpose. |
| **Your height** | "63 in 100 Malaysian men are shorter than you", and a strip with the average for your sex |
| **B40, M40 and T20** | Explains that these are household-income groups, and which group you'd be in if your salary were your household's only income. If that salary is under the average poverty line, it says so in the same "only income" terms. Never shown as a rank. |
| **Malaysia in numbers** | Six figures: typical (median) monthly salary, the pay gap between women and men, and the minimum wage with the next announced rate. Then adults with diabetes, high blood pressure and a BMI of 25 or more. Each says in plain words what it means ("Half of Malaysian employees earn less than this"). |

Height and BMI can go on the [share](#share) picture: height rank by default, BMI only if ticked.

**Header:** the OKAYTAK? logo with the tagline beside it (under it on phones), the EN / BM switch, **Sources**, which opens the sources popup, and **Share** (with a share icon), which opens the share popup.

**Footer:** one line naming the data sources with **See all sources**, which opens a popup listing each one with a link, "Not financial or medical advice", and a **Privacy** link to the privacy popup.

### Share

**Share** in the header opens a popup that turns the result into a picture to post, and invites others to try the site.

**The picture** (1080×1350 PNG, portrait for WhatsApp, Instagram and stories) is drawn on a canvas in the browser and updates as options are ticked:

| Option | Default | On the picture |
|---|---|---|
| My overall result | On | The word only ("Okay lah."). Not the count or the checks, which would make the BMI check easier to work out. The word can still hint at it: "Okay lah." beside good pay and savings means BMI is outside the normal range |
| My salary rank | On | "Top 40%", "My salary, among Malaysian employees" |
| My salary rank for my age | On (greyed out without an age) | "Top 37%", "My salary, among 30–34-year-olds" |
| EPF above or below target | On (greyed out without an EPF balance, with a hint to enter one) | An "Above target" or "Below target" pill, with no amounts |
| My height rank | On | "50 in 100 Malaysian men are shorter than me". Never the height itself |
| Show my BMI | Off | "BMI 22.2" and its range, e.g. "Normal range". Never the weight |
| Show my salary amount | Off | "RM3,500 a month" next to the salary rank, or "RM3,500", "My monthly salary" on its own if the rank is off |

Every picture also has the logo, tagline, a source line that names the surveys behind the ticked ranks ("Estimates from DOSM 2025 and NHMS 2014 data. Try yours at") and the site address.

**Buttons:**

| Button | What it does |
|---|---|
| **Share** / **Kongsi** | Sends the picture and the site link together through the phone's share sheet, with "Where do you stand in Malaysia? Try OkayTak?". Where a browser can't share files (most desktops), it saves the picture and copies the link instead. If the form isn't complete, it shares just the link. |
| **Save image** / **Simpan gambar** | Downloads `okaytak.png` only |

**The link is only the site address.** It's for inviting others, so it never carries the user's numbers. Some apps (Instagram, for example) drop the text and keep only the picture, which is why the address is also printed on it.

**Link preview:** when the link is pasted in WhatsApp, Telegram, Facebook or X, the app shows a card with a picture, the title and a short description. It's the same for everyone and holds no results. The text is in the `og:` tags in `index.html`, and the picture is `public/link-preview.png`, drawn by `scripts/link-preview.html` (steps inside). The card is in English only, because these apps read the page without running it. The tags hold the site's full address, so change them if the domain changes. Apps keep old previews for a while; [Facebook's Sharing Debugger](https://developers.facebook.com/tools/debug/) can refresh Facebook's copy.

Choices are remembered while the page stays open, and reset to the defaults on reload. The code is in `ShareDialog.svelte` (popup and buttons) and `lib/shareImage.ts` (drawing).

### Overall result

Three checks that count equally:

| Check | Okay when | Counted |
|---|---|---|
| Pay | You out-earn at least 40 in 100 people your age, **or** earn the average household poverty line (RM2,705) or more. Never okay below the minimum wage (RM1,700) | Always |
| Savings | EPF Akaun Persaraan is at or above Basic Savings for your age | Only with a balance entered, ages 18 to 60 |
| Health | BMI is in the Ministry of Health normal range (18.5 to below 23) | Always |

| Checks okay | English | Malay |
|---|---|---|
| All | Power lah. | Power lah. |
| At least half | Okay lah. | Okay je. |
| Fewer than half | Hang in there. | Sabar, ya. |
| Form not complete | Jom check. | Jom semak. |

The poverty line is a household figure, so it's used only as a floor that one salary can reach by itself. Nobody is called poor. Without it, someone aged 42 on RM3,200 would not pass; without the minimum wage rule, someone aged 22 on RM1,650 would.

It's a count, not a score out of 100: no official source says how to weigh pay against savings or BMI, so any weights would be made up. A check that isn't okay says "worth a look". Height isn't a check. **How is this worked out?** in the band opens a popup with the rules, which also says it's a quick guide, not a full picture of wellbeing. For people under 40 whose pay isn't okay yet, the popup adds "Pay usually keeps rising until your early 40s."

## Privacy

The popup lists five points. Each is true of the code, and must stay true:

1. **Worked out on your device.** There is no backend. Nothing the user types (age, salary, EPF balance, sex, height, weight) is sent anywhere.
2. **The data comes with the page.** All comparison figures are bundled as JSON at build time. Nothing is looked up while you type. The font is bundled too. The only third-party request is the visit counter in point 4.
3. **Nothing is saved.** The only thing in `localStorage` is the language (`okaytak.lang`).
4. **We count visits, without cookies.** Cloudflare Web Analytics records page views: path, referring site, country, browser, device type and load speed. It uses no cookies or `localStorage` and doesn't log query strings. It never gets what the user types. No ads, and no other third-party scripts.
5. **Sharing is your choice.** The share picture is drawn in the browser with only the parts the user ticks; nothing is uploaded to make it, and it only leaves the device if the user shares or saves it. The shared link is just the site address and never carries the user's numbers. See [Share](#share).

The popup ends with a check anyone can do: turn off the internet after the page loads, and everything still works.

The hosting service still sees normal page loads (IP address, browser), so the wording avoids claiming "we collect nothing at all".

## Stack

Vite, Svelte 5 and TypeScript. Plain CSS. The font, Plus Jakarta Sans, is bundled with the app (`@fontsource-variable/plus-jakarta-sans`) and used for everything at normal width: no stretched type. Vitest for the calculations and the data.

## Commands

```bash
npm install
npm run dev      # local server at http://localhost:5173
npm test         # tests for the calculations and the data files
npm run check    # type checks
npm run build    # static site in dist/
npm run data:status   # which figures are due for an update, and how
npm run data:update   # download the latest pay figures from OpenDOSM
```

`dist/` can be hosted on any static host. `vite.config.ts` sets `base: './'`, so the build works in a subfolder as well as at the root of a domain.

## Deploying to Cloudflare Pages

Live at <https://okaytaktu.pages.dev>.

Cloudflare builds and publishes the site from GitHub on every push to `main`. Other branches get their own preview address. A failing check or test stops the deploy.

One-time setup in the Cloudflare dashboard:

1. Open **Workers & Pages → Create application**, then the link at the bottom to continue to **Pages**, and choose **Import an existing Git repository**.
2. Connect GitHub, giving access to this repository only, then select it and choose **Begin setup**.
3. Fill in the settings below and choose **Save and Deploy**.

| Setting | Value |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run check && npm test && npm run build` |
| Build output directory | `dist` |
| Environment variables | None |

The project name becomes the address: `https://<project>.pages.dev`. For a custom domain, open the project's **Custom domains** tab.

Files Cloudflare reads:

| File | Purpose |
|---|---|
| `.node-version` | Node version for the build |
| `public/_headers` | Security policy (the page can only contact its own address and Cloudflare Web Analytics) and long caching for `assets/` |
| `public/404.html` | Shown for unknown addresses |
| `public/link-preview.png` | Picture shown when the site link is shared |

**Visitor counts:** after the first deploy, open the project's **Metrics** tab and choose **Enable** under Web Analytics. Cloudflare adds its script on the next deploy, so there is nothing to add to the code. Any other analytics tool needs changes to `public/_headers` and the privacy popup first.

## Data

The figures are bundled into the app at build time. The browser never calls any of the sources.

### Updating the figures

1. **See what's due:** `npm run data:status` lists every file with its year, when it was last checked and when to look next. For anything due it prints the steps. It also asks OpenDOSM whether a newer survey is out.
2. **Update the file:** `npm run data:update` downloads the pay figures. Every other file is edited by hand, following the `steps` written inside it.
3. **Check it:** `npm test` catches slips such as a missing age, swapped columns or BMI bands that don't add up. The same tests run before every deploy.

Only the file in `src/data/` changes. The year, source name, link, ages and figures on the page, in the popups and on the share image all come from it.

| File | What it holds | Updated |
|---|---|---|
| `wages.json` | Pay from the Salaries & Wages Survey, via [OpenDOSM](https://open.dosm.gov.my/data-catalogue/wages_age): median and mean overall, by sex and for 10 age groups (15–19 to 60–64). It covers **full-time paid employees who are Malaysian citizens** (not the self-employed, gig or part-time workers, or foreign workers), so the page says "Malaysian employees", never "workers" | Once a year: `npm run data:update` |
| `epf-basic-savings.json` | KWSP's Basic Savings in Akaun Persaraan for each age from 18 to 60, one table per year | By hand, every January |
| `minimum-wage.json` | Minimum wage rates with their start dates: RM1,700 now, RM2,000 from June 2027 (announced, not yet gazetted) | By hand, when a rate is announced or gazetted |
| `income-groups.json` | B40/M40/T20 cut-offs, and the median and mean household income used to test them, from the [Household Income Survey Report 2024](https://storage.dosm.gov.my/hies/household_income_2024.pdf) | By hand, after each Household Income Survey |
| `poverty.json` | Average Poverty Line Income for a household, from [Poverty in Malaysia 2024](https://www.dosm.gov.my/portal-main/release-content/poverty-in-malaysia-2024) | By hand, with `income-groups.json` |
| `height.json` | Average measured height by sex, adults 18–59: [Malaysian Adult Nutrition Survey 2014](https://iku.nih.gov.my/images/IKU/Document/REPORT/NHMS2014-MANS-VOLUME-2-SurveyFindings.pdf), Table 9.2 | By hand, when heights are measured again |
| `bmi.json` | BMI bands by sex from [NCD-RisC](https://www.ncdrisc.org/data-downloads.html), and the Ministry of Health's BMI limits | By hand, on a new release |
| `health.json` | Diabetes, high blood pressure and overweight, from the [National Health and Morbidity Survey 2023](https://iku.nih.gov.my/images/nhms2023/fact-sheet-nhms-2023.pdf) | By hand, after the next survey of all adults (NHMS 2025 covered ages 60 and over only) |

Every file has the same three parts:

- `source`: name in both languages (`{year}` is filled in), year, link, `checkedOn` and `verified`. While `verified` is `false`, the sources popup says that figure is still being checked.
- `update`: how, when, `nextCheck` and the steps. It's for people only and isn't in the built site.
- The figures.

`src/data/index.ts` is the only code that reads these files. To add a source: add the JSON file, export it from `index.ts` with an entry in `sources`, add its title to `sourceTitles` in `en.ts` and `ms.ts`, and add a check to `data.test.ts`.

### Figures that switch by date

Two files can be updated early, and the page changes over by itself on the day, using the visitor's date:

- **EPF:** the page uses the latest year in `years` that has started. If January comes and the new table isn't there, it keeps showing last year's, labelled with that year.
- **Minimum wage:** the page uses the latest rate with `gazetted: true` whose date has passed. A rate that is only announced is shown as coming, but never takes over until it's marked as gazetted.

KWSP's [Retirement Income Adequacy framework](https://www.kwsp.gov.my/en/w/epf-releases-belanjawanku-2024/2025-and-retirement-income-adequacy-framework) raises the level at age 60 each 1 January: RM270,000 in 2026 (in the app now), RM300,000 in 2027, RM330,000 in 2028, RM360,000 in 2029 and RM390,000 in 2030. The tests check each table against these. Don't use the press release's Table 1: it shows the final 2030 levels.

### How the ranks are estimated

DOSM publishes a median and a mean for each survey, not the full distribution. `src/lib/calc.ts` models pay as lognormal, using the median for its centre and the mean/median ratio for its spread. "Top 23%", "out-earn 62 in 100" and the age group's middle half come from that model, so they are estimates. The page says so.

Height ranks treat height as normally distributed around the measured average. The survey doesn't publish the spread, so it's assumed: 7 cm for men, 6 cm for women. The sources popup says so.

There are two sets of BMI cut-offs in the data. The user's own range uses the Ministry of Health's (overweight from 23, obese from 27.5). The national bands and the "overweight or obese" figure use the WHO's (25 and 30), because that's how they are published; both state the BMI numbers they use.

## Layout

```
src/
  App.svelte              form panel beside the result cards
  app.css                 colours, type and shared card classes
  components/
    IncomeForm            form, phone collapse and summary, privacy link
    Verdict               yellow overall result band
    SalaryCard            Top x% and the 100-dot grid
    AgeCard               age-group rank and middle-half strip
    EpfCard               EPF above/below Basic Savings
    GroupsCard            B40/M40/T20 explainer
    FactsCard             Malaysia in numbers
    HeightCard            height against the average for your sex
    BmiCard               BMI, normal weight range and national bands
    Modal                 frame every popup shares: title, close button, sheet on phones
    Popup                 a Modal with a list of points, used by PrivacyDialog, SourcesDialog and Verdict
    PrivacyDialog         privacy popup
    SourcesDialog         data sources popup, one entry per source with a link
    ShareDialog           share popup: picture preview, tick boxes, Share and Save image
    SiteHeader, SiteFooter   header (logo, tagline, EN/BM, Share) and footer
  lib/calc.ts             the maths: percentiles, overall result, EPF lookup, height and BMI (tested)
  lib/form.ts             reading typed text and the accepted ranges (tested)
  lib/format.ts           ringgit, ratios and dates as text (tested)
  lib/state.svelte.ts     page state and language
  lib/shareImage.ts       draws the 1080×1350 result image on a canvas
  lib/i18n/en.ts, ms.ts   all page text
  data/*.json             the figures, each with its source and how to update it
  data/index.ts           the only code that reads them; everything else imports from here
  data/current.ts         picks the EPF table and minimum wage for today (tested)
  data/data.test.ts       checks the figures before every deploy
scripts/data-status.ts    lists what is due for an update
scripts/data-update.ts    downloads the pay figures
```

On a wide screen the form sits on the left and stays in view while the results scroll. The cards are in two columns, with "Malaysia in numbers" across the full width. Below 1100px the cards stack in one column, and below 760px the form goes above the results.
