# AdScope user guide

This guide is for a small-business owner or marketer who wants to run AdScope on their own computer and use its plan. You do not need to have used a terminal before. A [later part](#make-it-your-own) is for people who want to change the plan.

## What AdScope is for

AdScope is a one-page plan for the first month of Facebook and Instagram ads for a local business, starting in London. It sets out what to check before launch, where to advertise first, what to post, how to judge results and what to report each week.

It is a planning prototype. It does not:

- connect to Meta, a CRM or any tracking service
- create, schedule or publish posts or ads
- spend money or control a budget
- save anything you do on the page
- show live results

Values that do not exist yet read **Pending**. You run the ads yourself in Meta's own tools.

## Contents

- [Get it running](#get-it-running)
- [A quick tour](#a-quick-tour)
- [Overview and map](#overview-and-map)
- [Setup](#setup)
- [Strategy](#strategy)
- [Calendar](#calendar)
- [Creative](#creative)
- [Budget](#budget)
- [Report](#report)
- [Handover](#handover)
- [A first-month routine](#a-first-month-routine)
- [Make it your own](#make-it-your-own)
- [Keyboard use and accessibility](#keyboard-use-and-accessibility)
- [Troubleshooting](#troubleshooting)
- [Glossary](#glossary)

## Get it running

You do this once on each computer. After that you only need step 4.

### 1. Install Node.js

Node.js is the free program that builds and runs the page. AdScope needs version **22.18 or newer**.

1. Go to [nodejs.org](https://nodejs.org) and download the installer marked LTS (long-term support).
2. Run it and keep the suggested settings.
3. Open a terminal, the window where you type commands. On Windows, open the Start menu, type `cmd` and open **Command Prompt**. On a Mac, open **Terminal**.
4. Type `node -v` and press Enter. You should see a version number. Check that it is 22.18 or higher.

If the terminal was already open while you installed, close it and open it again.

### 2. Get the code

Use either way.

**Download a ZIP (nothing else to install).** Open the [project page on GitHub](https://github.com/zainkhan20078-spec/adscope-campaign-dashboard), choose **Code**, then **Download ZIP**. Unzip the file and remember where the folder is. It is usually called `adscope-campaign-dashboard-main`.

**Or use git**, if you have it:

```bash
git clone https://github.com/zainkhan20078-spec/adscope-campaign-dashboard.git
cd adscope-campaign-dashboard
```

### 3. Open a terminal in the folder

If you used git and `cd` as above, you are already there. Otherwise:

- **Windows:** open the folder in File Explorer (the one that contains `package.json`), click the address bar, type `cmd` and press Enter.
- **Mac:** open Terminal, type `cd` and a space, drag the folder onto the window and press Enter.

### 4. Install and start

Run these one at a time. The first downloads what the project needs, so you need an internet connection.

```bash
npm ci
npm run dev
```

`npm ci` may print warnings. Carry on unless a line begins `npm error`.

`npm run dev` then shows something like this:

```
VITE v7.3.8  ready in 1068 ms

➜  Local:   http://localhost:5173/
```

Open that address in your browser. It points to your own computer, so nobody else can see the page.

**To stop**, click the terminal and press Ctrl+C. On a Mac this is also Ctrl+C, not Command+C. To start again, open a terminal in the folder and run `npm run dev`.

### Make a copy that opens as a file

To open AdScope without a terminal, build it:

```bash
npm run build
```

This creates a `dist` folder. Double-click `dist/index.html` to open it.

Keep `index.html` and the `creative-assets` folder together. The page's code, styles and font are inside `index.html`, but the two ad pictures are separate files. To move or send the copy, take the whole `dist` folder.

In a copy opened this way, **Download PNG** opens the picture in the browser instead of saving it. Right-click the picture and choose **Save image as**, then use the Back button to return. **Download CSV template** works as usual.

## A quick tour

![The top of AdScope with five numbered markers: the section list, the theme button, two shortcut buttons, the stage selector and the UK map](media/guide/tour.png)

1. **The section list.** Eight stops, from **Overview** to **Handover**. Click one to jump to it. The lime marker follows you as you scroll.
2. **The theme button**, under **Draft, not live**. It switches between light and dark.
3. **Shortcuts.** **See the campaign plan** jumps to Strategy and **View launch checklist** jumps to Setup.
4. **When to expand.** Choose **London**, **South East** or **Rest of the UK**.
5. **The map.** It lights the stage you chose.

On a narrower window or a phone, the list moves behind a menu button at the top.

<img src="media/guide/phone-menu.png" width="390" alt="The open menu on a phone, with markers on the theme button and the section list">

1. The theme button, next to the button that closes the menu.
2. The full section names. Choosing one closes the menu and jumps there.

## Overview and map

**What it is for:** seeing the shape of the plan and the condition for moving on from each area.

![The overview with South East chosen, with markers on the stage selector, the condition for moving on and the map](media/guide/map-stages.png)

1. Under **When to expand**, choose a stage.
2. Read the description, then **Move on when**. This is the condition for leaving that stage.
3. Check the map to see which area the stage covers. The outlines are approximate and are not a targeting boundary.

All three stages read **Not started**. Choosing one does not change that.

Below the dark panel:

- **Primary goal**, **Launch market** and **Campaign status** give the starting position.
- **Working assumption** says what the plan assumes about the business. Check every point against your own.
- **Location is an estimate** reminds you to validate targeting controls and lead postcodes before expanding.
- Four measures, from **Spend against budget** to **Booked and attended calls**, all read **Pending**.

**What to do next:** write down where your service area differs from the plan, and what counts as a qualified call for you.

## Setup

**What it is for:** eight things to settle before any money is spent. The section on the page is headed **Launch prerequisites**.

![The launch checklist with two items marked, with markers on the count, a checkbox and the activation status](media/guide/checklist.png)

1. The count of items you have marked.
2. Click an item, or its box, to mark it. Click again to clear it.
3. **Activation status** reads **Draft for approval** however many boxes you mark.

To use it, read each item's description, do the work outside AdScope, then mark it.

Marks are a memory aid only. They are not approvals, and they disappear when you reload or close the page. Keep your real record, with who approved what and when, somewhere else.

**What to do next:** give each unmarked item an owner and a date.

## Strategy

**What it is for:** how the campaign is organised, under the heading **Campaign structure and geography**.

1. Read the three stops in order: **London** (Local), **South East** (Regional) and **Rest of the UK** (National).
2. Read the **Gate** before South East and before Rest of the UK. Each is the short form of what must be true before you open that area.
3. Read the objective: one objective aligned to the real lead or booking flow.
4. Read the three notes: **No customer-list upload**, **Automation selectively** and **Audience and retargeting**.

**What to do next:** name your one objective and agree who decides that a gate has been met.

## Calendar

**What it is for:** four weeks of ideas, headed **Four-week content and ad calendar**. Each week has a theme (**Introduce**, **Educate**, **Build trust**, **Invite action**), three organic posts (**Mon** image, **Wed** video or reel, **Fri** carousel) and one **Paid action**.

![The calendar with one paid action selected, with markers on the chosen cell, its detail and the planning note](media/guide/calendar-review.png)

1. Select any entry. It turns lime with a tick.
2. Read it in full at the top, marked **Selected for review**. On a phone this appears at the bottom of the screen.
3. Check the **Planning note**: confirm the claim, destination, owner, approval and publishing date before the idea goes live.

Select the same entry again to clear it. There are no dates on the page. **Dates assigned after kickoff** means you set them.

Under the calendar, **Workflow** lists eight steps from **AI draft** to **Measure**, followed by the rules for honest content and the formats to prepare. Organic posts and reels are scheduled in Meta Business Suite. Paid campaigns are built in Meta Ads Manager.

**What to do next:** put dates and owners against week 1 in your own calendar, and take each item through the workflow.

## Creative

**What it is for:** the **Initial creative brief**, to hand to whoever writes or designs the ads.

1. The **Draft for approval** preview shows the image headline, body text and call to action together.
2. **Video outline** breaks a short video into four timed scenes.
3. The numbered list from **Offer** to **Optimise** is the order of work, beside the colour and imagery note.
4. **Carousel** gives five frames. If they do not all fit, scroll sideways.

The wording is a starting draft. Replace any claim you cannot support, and do not show illustrative screens as real client results.

**What to do next:** agree the headline and body text, then brief the video and carousel.

## Budget

**What it is for:** the **Budget and optimisation rules**. The plan holds no budget figure; you agree it.

1. **Before launch:** agree the limits and who may change them. The **80% / 20%** split between the main test and a challenger is provisional and applies only if the budget is large enough. With a small budget, test one thing after another.
2. **Operating cadence:** what to check each working day and twice weekly, when to pause, and which changes need approval.
3. The three formulas:
   - **Qualified-lead cost:** spend ÷ qualified leads
   - **Customer acquisition cost:** spend ÷ attributed new customers
   - **Revenue ROAS:** attributed revenue ÷ ad spend. This is not profit.
4. **Diagnostic only:** after allowing for reporting lag, if you have spent twice the agreed target cost per qualified lead with no qualified lead, investigate. It is not statistical proof of failure.

**What to do next:** write down your media ceiling, daily cap and acceptable acquisition costs, and get them approved in writing.

## Report

**What it is for:** the **Weekly report template**, a blank table of eight measures.

![The report table filtered by the word qualified, with markers on the search box, the download button, the report details and the count](media/guide/report-search.png)

1. **Find a metric** filters the rows. It searches the metric names and interpretations. **Clear search** appears if nothing matches.
2. **Download CSV template** saves `weekly-report-template.csv`, which opens in a spreadsheet. It always contains all eight rows, whatever you searched for.
3. **Period**, **Geography** and **Attribution setting** are placeholders. Add them to your spreadsheet, as they are not in the CSV.
4. The count of rows shown.

Each week:

1. Save a new copy of the CSV and note the period, market and attribution setting.
2. Replace **Pending** with figures from Meta Ads Manager and your own lead records. Leave **Pending** where you have no real figure.
3. Write the **Summary**: three observations, two next actions, one decision needing approval.
4. Check Meta's attributed figures against your CRM or lead register. Keep platform-attributed revenue separate from verified revenue. Neither proves the ads caused the sales.

## Handover

**What it is for:** the draft ads and the list of things needed before anything goes live. The section is headed **Handover and ongoing execution**.

1. Under **Ready-to-review PNGs**, look at **London first** and **Clearer decisions**. Each is 1080 x 1350 pixels.
2. Choose **Download PNG** to save one.
3. Read **Before activation, supply** and gather the four items.
4. Read **This is a blueprint, not active service**.

Neither ad is approved. Confirm the business identity, claims, booking destination and call to action before publishing. The pictures carry AdScope's name and example wording, so most businesses will want to [replace them](#replace-the-ad-concepts).

**What to do next:** send the drafts and the supply list to whoever approves your ads.

## A first-month routine

This gathers the plan's own instructions into one checklist.

**Before launch**

- Settle the eight [launch prerequisites](#setup).
- Agree the total media ceiling, maximum daily exposure and written authority for changes.
- Set pause and scale thresholds only after agreeing acceptable acquisition costs.
- Do not put budget into retargeting until audience size and consent support it.
- Supply the booking URL, brand assets, business description, prior results if you have them, the approved budget, reporting day, approval turnaround, lead-response owner and escalation rules.
- Assign dates to the calendar, and approve copy, visuals, destination URLs, targeting and spending limits.

**Each working day**

- Check delivery, broken links, rejected ads, tracking, pacing and lead routing.
- Pause for broken tracking or checkout, misleading creative, unsafe comments, or spend outside approved limits.

**Twice weekly**

- Review creative and audience tests, allowing for the sales cycle and delays in conversion reporting. Do not choose winners from clicks alone.

**Weekly**

- Publish the three organic posts and carry out that week's paid action.
- Fill in the [report](#report) and write the summary.
- Document any changes you made.

**Before expanding**

- Check the stage's [Move on when](#overview-and-map) condition. To leave London: reliable tracking and qualified leads within the agreed acquisition ceiling across two complete reporting periods.
- Validate targeting controls and lead postcodes.
- Get approval for any increase in total spend or a new geographic stage.
- If performance weakens, return to the last viable allocation and inspect creative, offer, tracking and follow-up.

## Make it your own

The page's wording lives in plain text files in `src/content/`. Open them with any code editor or plain text editor. Do not use a word processor.

| File | What it changes |
| --- | --- |
| `plan.ts` | Overview heading and buttons, the facts, working assumption, four measures and footer |
| `stages.ts` | The three stages, their conditions, map descriptions and campaign notes |
| `navigation.ts` | Section names, the product name and **Draft, not live** |
| `checklist.ts` | The launch checklist and activation status |
| `calendar.ts` | Weeks, posts, planning note, workflow and publishing note |
| `creative.ts` | Ad preview text, video outline, process steps, colour note and carousel |
| `budget.ts` | Budget rules, cadence, diagnostic and formulas |
| `report.ts` | Report rows, columns, summary and CSV file name |
| `handover.ts` | The ad list, supply list and blueprint notice |
| `ukMap.ts` | Map dots. Generated by `npm run map`, so do not edit it by hand |

The browser tab title and page description are in `index.html`.

Three things to keep as they are:

- The checklist layout is built for eight items. Reword them, but keep eight.
- Every calendar week needs all four entries: `mon`, `wed`, `fri` and `paid`.
- Report metric names and checklist `id` values must each be different from one another.

### An example edit

To change the primary goal shown under the dark panel, open `src/content/plan.ts` and find:

```ts
{ term: 'Primary goal', value: 'Qualified calls', note: 'Agree qualification first' },
```

Change the text between the quotation marks:

```ts
{ term: 'Primary goal', value: 'Booked consultations', note: 'Agree qualification first' },
```

Save the file. If `npm run dev` is running, the page updates by itself. Keep the quotation marks and commas. If your text contains an apostrophe, use the curly one (’) or it will end the text early.

### Replace the ad concepts

The two pictures are drawn from web pages in `creatives/`. Their wording is in `option-a-london-first.html` and `option-b-clearer-decisions.html`, and their colours and layout are in `ads.css`. Option A also has its own copy of the map dots.

1. Edit the wording in one of those HTML files. Longer text may not fit, so check the result.
2. Install the export tool, then redraw both pictures:

   ```bash
   npm install --no-save playwright
   npm run creatives
   ```

   This uses Edge or Chrome. If you have neither, run `npx playwright install chromium` first.

3. Open the new files in `public/creative-assets/`.
4. In `src/content/handover.ts`, update each ad's `label`, `alt`, `downloadLabel` and download `filename` to match.

If you rename the HTML files, also change the `names` list in `scripts/export-ads.mjs` and the `asset(...)` names in `handover.ts`.

The **Creative** section's preview is separate: change it in `creative.ts`.

### Check your changes

Stop the page with Ctrl+C, then run:

```bash
npm run typecheck
npm test
npm run build
```

The first looks for typing mistakes, the second checks the plan's data, and the third rebuilds `dist`. If any reports an error, read the file name and line number in the message and fix that line.

## Keyboard use and accessibility

- **Tab** moves forward and **Shift+Tab** moves back. A ring shows where you are.
- The first Tab on the page reaches **Skip to content**. Press Enter to use it.
- In **When to expand**, Tab to the chosen stage, then use the arrow keys.
- In the checklist, **Space** marks or clears an item.
- In the calendar, **Enter** or **Space** selects an entry and clears it again.
- When the carousel is wider than the window, Tab to it and use the left and right arrow keys.
- In the narrow-window menu, **Enter** opens it and **Escape** closes it.
- The page starts in your system's light or dark setting.
- If your system asks for reduced motion, the page turns its animations off.
- The map has a text description, and the checklist count, report count and selected calendar entry are marked up to be announced by screen readers.
- At 360 pixels wide, the page does not scroll sideways.

These were checked in the code and in Microsoft Edge. AdScope has not been tested here with a screen reader, and this is not a formal accessibility audit.

## Troubleshooting

**Your Node.js is too old.** `npm ci` warns `EBADENGINE Unsupported engine`, `npm run dev` may say that Vite requires a newer version, or `npm test` stops with `Unknown file extension ".ts"`. Run `node -v`, then install version 22.18 or newer.

**`Could not read package.json`.** The terminal is in the wrong folder. Open it in the folder that contains `package.json`. A ZIP sometimes unzips to a folder inside a folder.

**`'vite' is not recognized`.** (Or a similar "not found" message.) Run `npm ci` first.

**`Port 5173 is in use, trying another one...`** This is not an error. Another copy is probably running. Open the new address shown, such as `http://localhost:5174/`, or stop the other copy with Ctrl+C.

**The ad pictures are missing.** You see only their descriptions. `index.html` has been moved without the `creative-assets` folder. Put them back side by side.

**Download PNG opens the picture.** You opened the page as a file. See [Make a copy that opens as a file](#make-a-copy-that-opens-as-a-file).

**Ticks and selections have gone.** Reloading or closing the page clears checklist marks, the selected calendar entry, the chosen map stage and your theme choice. Nothing is saved.

**`Playwright is needed to export the ads and is not installed.`** Run `npm install --no-save playwright`, then `npm run creatives`. Running `npm ci` again removes it, so you would install it again.

## Glossary

| Term | Meaning |
| --- | --- |
| Qualified lead | An enquiry that meets the conditions you agreed for a realistic potential customer |
| ROAS | Return on ad spend: revenue credited to ads divided by what the ads cost. It is not profit |
| CTR | Click-through rate: clicks divided by the number of times an ad was shown. A "link CTR" counts only clicks on the link |
| CPA, customer acquisition cost | The cost of gaining one of something. CPA can mean cost per action, so say which. Customer acquisition cost is spend divided by new customers |
| Attribution | The rules used to decide which ad, if any, gets credit for a sale or enquiry, and within what time |
| Pixel | A piece of code on a website that tells Meta what visitors do there, subject to their consent |
| Conversions API | A way to send the same kind of events to Meta from your server or systems instead of the visitor's browser |
| Deduplication | Making sure an event sent by both the pixel and the Conversions API is counted once |
| UTM | Short labels added to a link so your website analytics can tell where a visitor came from |
| Retargeting | Showing ads to people who have already visited or interacted with your business |
| Advantage+ | Meta's name for a range of its automated advertising features |
| Incrementality | The results that happened because of the ads and would not have happened without them |
| Reach, impressions, frequency | The number of people who saw an ad, the number of times it was shown, and the average times per person |
| Organic | Posts you publish without paying to promote them |
| CTA | Call to action, such as the button on an ad |
| CRM | Customer relationship management system: where you record leads and customers |
| 2FA | Two-factor authentication: a second check, such as a code, when signing in |
