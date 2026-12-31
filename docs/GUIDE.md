# Catchment user guide

This guide is for a small-business owner or marketer who wants to run Catchment on their own computer and plan a first month of ads. You do not need to have used a terminal before. A [later part](#adapt-the-content) is for people who want to change the built-in wording.

## What Catchment is for

Catchment helps you plan and keep track of the first 28 days of local Facebook and Instagram ads. You agree limits, prepare, plan posts, record what happened each week, and then decide whether to widen the area your ads reach.

It does **not** connect to Meta or anything else. It does not publish, schedule or pay for ads, and it cannot see your results. You run the ads in Meta's own tools and type the figures into Catchment. There is no account, and what you enter stays in your browser.

## Contents

- [Get it running](#get-it-running)
- [Choose a country](#choose-a-country)
- [Find your way around](#find-your-way-around)
- [Overview](#overview)
- [Setup](#setup)
- [Start cities](#start-cities)
- [Areas](#areas)
- [Budget](#budget)
- [Calendar](#calendar)
- [Creative](#creative)
- [Numbers in each country](#numbers-in-each-country)
- [Record a week](#record-a-week)
- [Reports](#reports)
- [Read the widening conditions](#read-the-widening-conditions)
- [Keep a backup](#keep-a-backup)
- [Two countries at once](#two-countries-at-once)
- [Adapt the content](#adapt-the-content)
- [Keyboard use and accessibility](#keyboard-use-and-accessibility)
- [Troubleshooting](#troubleshooting)
- [Glossary](#glossary)

## Get it running

**The quick way:** open [Catchment](https://zainkhan20078-spec.github.io/catchment/) in your browser. There is nothing to install, and what you enter stays in that browser. Go straight to [Choose a country](#choose-a-country).

The steps below are for running your own copy, for example to change the wording. You do them once on each computer. After that you only need step 4. Your own copy and the website keep separate saved plans, so use [export and import](#keep-a-backup) to move one across.

### 1. Install Node.js

Node.js is the free program that builds and runs the page. Catchment needs version **22.18 or newer**.

1. Go to [nodejs.org](https://nodejs.org) and download the installer marked LTS (long-term support).
2. Run it and keep the suggested settings.
3. Open a terminal, the window where you type commands. On Windows, open the Start menu, type `cmd` and open **Command Prompt**. On a Mac, open **Terminal**.
4. Type `node -v` and press Enter. You should see a version number. Check that it is 22.18 or higher.

If the terminal was already open while you installed, close it and open it again.

### 2. Get the code

Use either way.

**Download a ZIP (nothing else to install).** Open the [project page on GitHub](https://github.com/zainkhan20078-spec/catchment), choose **Code**, then **Download ZIP**. Unzip the file and remember where the folder is. It is usually called `catchment-main`.

**Or use git**, if you have it:

```bash
git clone https://github.com/zainkhan20078-spec/catchment.git
cd catchment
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

To open Catchment without a terminal, build it:

```bash
npm run build
```

This creates a `dist` folder. Double-click `dist/index.html` to open it. Keep `index.html` and the `creative-assets` folder together: everything is inside `index.html` except the full-size sample ads that **Open at full size** shows. To move or send the copy, take the whole `dist` folder.

The copy opened as a file and the one opened at `localhost` keep separate saved plans. Use [export and import](#keep-a-backup) to move a plan between them.

## Choose a country

The first time you open Catchment, the Overview asks **Where will you advertise?**

![The start screen with numbered markers on the country choice, Start your plan, Explore with example data, the Country list and the Plan menu](media/guide/start.png)

1. Choose **United Kingdom**, **Spain**, **United States** or **Canada**. Each has its own plan, in its own currency.
2. **Start your plan** takes you to Setup.
3. **Explore with example data** fills the plan with a fictional business three weeks in. A band at the top says **Example data**, with **Clear example data** beside it. Try this first if you want to look around.
4. **Country**, in the side bar, switches plans at any time. Nothing is lost by switching.
5. The **Plan** menu exports, imports, loads the example and resets.

## Find your way around

There are seven screens: **Overview**, **Setup**, **Areas**, **Budget**, **Calendar**, **Creative** and **Reports**. On a wide window they are listed in the side bar. Below it, **Saved in this browser** confirms that your entries are kept, and the button beside **Plan** switches between light and dark.

![The Plan menu with markers on Export plan, Import plan, Load example data and Reset plan](media/guide/plan-menu.png)

1. **Export plan** saves a copy to a file.
2. **Import plan** opens a saved copy.
3. **Load example data** replaces the current country's plan with the example, after asking.
4. **Reset plan** clears the current country's plan, after asking.

After loading, importing or resetting, a message with **Undo** appears above **Saved in this browser**, or near the top on a narrow window. It takes its own space, so it covers nothing, and stays until you use it, dismiss it or make another change.

On a phone or narrow window, everything is behind the menu button at the top right.

<img src="media/guide/phone-menu.png" width="390" alt="The open phone menu with markers on the Country list, the screens and the plan commands">

1. The country.
2. The seven screens.
3. Export, import, example, reset and the theme.

Entries save as you make them. The exception is a week you are recording, which is saved when you press **Save week**.

## Overview

**What it is for:** seeing where the month stands and what to do next.

![The overview with markers on the key figures, Next actions, the current area and the saved status](media/guide/overview.png)

1. **Key figures:** spend, qualified leads, cost per qualified lead and return on ad spend, for the 28 days from your launch date. A dash means there is not enough recorded to work a figure out.
2. **Next actions:** what needs attention, each with a link to the screen where you deal with it. Below it, a chart shows spend against your ceiling.
3. **Current area:** the map and the conditions for widening.
4. **Saved in this browser.** If it reads **Not saved. Export to keep it.**, see [troubleshooting](#troubleshooting).

## Setup

**What it is for:** who the ads are for, and what must be in place before launch.

1. Fill in **Business name**, **Service area**, **Offer** and **What counts as a qualified lead**. Agree that last one before launch: every cost figure depends on it.
2. Choose a **Launch date**. Any day moves to the Monday of its week. If you change it after recording weeks or publishing posts, Catchment first shows what will move and asks you to confirm. You can also set it on the Calendar.
3. In the United States or Canada, choose your [start cities](#start-cities).
4. Work through the **Launch checklist**.

![The launch checklist with markers on the count, a checkbox, the Owner column and the Due date column](media/guide/checklist.png)

1. How many of the eight items are done. **Show** can list only the outstanding ones.
2. Mark an item done when the work is finished. This is your own record, not an approval from Meta or anyone else.
3. Give each item an **Owner**.
4. Give it a **Due date**. An item past its date and not marked done reads **Overdue**. Date boxes are written the way your computer writes dates.

Further down, **Check before you advertise here** gives notes on the rules for the chosen country, with links to official sources and the date each was checked. They are a starting point, not legal advice. **What to supply** lists what to gather before launch.

## Start cities

The United States and Canada plan by city. In the other two countries the start area is London or Madrid.

- **United States:** New York, Los Angeles, Chicago, Houston, Phoenix, Philadelphia, San Antonio, San Diego, Dallas, Miami, Atlanta and Seattle.
- **Canada:** Toronto, Montréal, Vancouver, Calgary, Edmonton, Ottawa, Winnipeg, Québec City, Hamilton and Halifax.

A new plan starts with every city chosen.

![The start cities with markers on Select all, Clear, the count and a city checkbox](media/guide/start-cities.png)

1. **Select all** chooses every city.
2. **Clear** removes them all. You need at least one, so your saved choice stays until you choose another.
3. How many are chosen.
4. Select a city to add or remove it.

Ads start in every chosen city at once, and their results are recorded together as **one group**, not city by city. A small budget spread over many cities may teach you little about any one of them; the Budget screen shows the average for each.

Once you have recorded weeks, a change waits until you press **Apply city change** and confirm it. A choice you have not applied yet is kept while you visit other screens, until you close the page; **Keep saved cities** drops it. No record is deleted, but weeks from before the week of the change no longer count towards widening, because they covered different places.

## Areas

**What it is for:** seeing how far your ads are planned to reach, and deciding whether to reach further.

There are three areas, in order: your start area, the region around it (or your cities' home states or provinces), then the rest of the country.

![The Areas screen with markers on the current position, the widen button, Show on map, the map and the list of areas](media/guide/areas.png)

1. Where your ads are planned for, whether you may widen, and what is still missing.
2. **Widen to...** appears only when every condition is met. It asks you to confirm.
3. **Show on map** previews another area without changing your plan.
4. The dot map. Rings show the start cities when the first area is shown. Alaska, Hawaii and the Canary Islands sit in frames.
5. **The three areas**, each with its conditions and the box you select to confirm one of them.

Widening changes your plan only. Agree any higher spend first, then change the targeting in Meta Ads Manager. If results weaken, **Return to...** goes back to the previous area. Location targeting is an estimate, so check where your leads actually are.

## Budget

**What it is for:** agreeing the limits before money is spent. Catchment does not control spend, so set the same limits in Meta Ads Manager.

![The Budget screen for Spain with markers on the spend ceiling, the note saying how it was read and the results](media/guide/budget-spain.png)

1. Type each limit and press Enter or click elsewhere: **Total spend ceiling** (for all 28 days), **Daily cap**, **Target cost per qualified lead**, **Maximum acquisition cost** and **Main test share**.
2. When a number holds a separator, Catchment says how it read it.
3. **What these limits mean** is arithmetic on your inputs, not a forecast. It shows the average per day, whether the daily cap could pass the ceiling, the split between main test and challenger, and the spend that should make you investigate.

Further down are **Spend so far** (from your weekly records), rules for spending, what to check while ads run, and the formulas.

## Calendar

**What it is for:** four weeks of three organic posts (Monday image, Wednesday video or Reel, Friday carousel) and one paid action each.

![The calendar with markers on the launch date, the status filter, a week heading and a post](media/guide/calendar.png)

1. **Launch date** puts real dates on the plan. Without it the calendar runs as weeks 1 to 4.
2. **Show by status** filters the posts.
3. Each week has a theme: Introduce, Educate, Build trust and Invite action.
4. Select a post to open it.

![A post open for editing with markers on its text, owner, status and the checks before it goes live](media/guide/post.png)

1. Replace the suggested text with your own. **Use the suggestion** brings the original back.
2. Name an owner.
3. Set the status: **Idea**, **Drafted**, **Approved**, **Scheduled** or **Published**.
4. From Approved onwards, check the claim, destination, owner, approval and date. The status is your own note and records nobody's approval.

A post past its date and not marked Published counts as late, even if scheduled. In Canada you can choose **English (Canada)** or **French (Canada)** under **Sample language**, here and on the Creative screen. Your own post text and ad copy are kept separately for each, so writing in one does not change the other. Spanish and French suggestions show their meaning in English; your own wording does not.

## Creative

**What it is for:** draft material to hand to whoever writes or designs the ads.

![The Creative screen with markers on the sample artwork and its download button](media/guide/creative.png)

1. Two sample ads for the country and sample language, 1080 × 1350 pixels. English and French Canada each have their own pair.
2. **Download sample PNG** saves one. They carry the Catchment name: use them as a layout reference and do not publish them as they are for another business.

Below are **Ad copy** (headline, body, tagline and call to action, which you can edit, copy and restore, with a separate version for each sample language), a video outline, five carousel frames, the palette and content rules. All of it is draft. Replace any claim you cannot support.

## Numbers in each country

Type numbers the way the chosen country writes them.

| Country | Thousands | Decimals | Example amount |
| --- | --- | --- | --- |
| United Kingdom | comma | dot | £1,200.50 |
| United States | comma | dot | US$1,200.50 |
| Canada | comma or space | dot (a comma with one or two digits after it is also read as a decimal) | CA$1,200.50 |
| Spain | dot or space | comma | 1.200,50 € |

You may leave out the currency symbol and the thousands separator. Money takes up to two decimal places; counts such as leads must be whole numbers.

**Spain needs care if you are used to British or American figures.** `1.200` means one thousand two hundred, and `12,50` means twelve and a half. Typing `12.50` or `1,200` is refused with a suggestion of what to type, and what you had saved stays as it was.

## Record a week

Do this once your ads have run. You need your figures from Meta Ads Manager and from your own list of leads.

1. Open **Reports** and press **Add week**.
2. Fill in the form.
3. Press **Save week**.

![The Add a week form with markers on the week, area, spend, reach, qualified leads and Save week](media/guide/week.png)

1. **Week starting** proposes the first week without a record. Any day moves to its Monday.
2. **Area:** each area has one record a week.
3. **Spend** and the other figures, grouped as Delivery, Site and leads, Calls and Sales.
4. A box left **Blank** means you did not record it.
5. **0** means the figure really was zero.
6. **Save week**.

**Blank and zero are different.** Blank leaves the week out of any sum that needs that figure. Zero counts: a week with spend and 0 qualified leads has missed the target and feeds the spend check.

Add your notes (three observations, two next actions and one decision needing approval is a good aim). Select **This week is complete** when the figures are final; it needs spend and qualified leads, and only complete weeks count towards widening. Warnings such as "Reach is above impressions" ask you to check, but do not stop you saving. Leave revenue blank until you know it.

To correct a week, select its date in the table. The bin button deletes it, and you can undo straight afterwards.

## Reports

![The Reports screen with markers on Add week, Export CSV, the spend check, the weeks table and the view switch](media/guide/reports.png)

1. **Add week**.
2. **Export CSV** saves every recorded week to a spreadsheet file. For Spain it puts semicolons between columns and writes decimals with a comma, so `1200,5`, with no thousands separator. The other countries use commas between columns and a dot for decimals.
3. **Spend check:** how much has been spent since the last qualified lead, against a line at twice your target. It is a prompt to look, not proof of failure.
4. **Weeks**, with totals. Weeks outside the 28 days are marked and left out of the headline figures.
5. Switch between **Results** and **Delivery and site**.

Further down, **Week by week** charts cost per qualified lead and spend (each can be shown as a table), and **Funnel and notes** reports on one week or all of them. **Print report** prints that selection; choose "Save as PDF" in the print window for a file.

Check Meta's attributed figures against your own lead records. Neither proves the ads caused a sale.

## Read the widening conditions

Each condition reads **Met**, **Not met** or **Needs data**.

| Area you are in | To widen (or stay viable) |
| --- | --- |
| Start area | Tracking confirmed, and two weeks within target |
| Region | Two weeks within target, and sales capacity for more leads confirmed |
| Whole country | Economics confirmed, at least one week with sales and revenue, and acquisition cost within your maximum where it can be worked out |

**Two weeks within target** means the two latest complete weeks for that area are back to back, and each cost no more than your target per qualified lead. Exactly on target passes. A week with no qualified leads fails.

Two more things block widening from your current area: recorded spend over the ceiling, and a spend check that is not clear.

Weeks before launch never count. After you widen or return to an earlier area, or change start cities once weeks are recorded, only weeks from that week onwards count for your current and later areas. The condition says which date it is counting from.

Meeting every condition moves nothing. You decide.

## Keep a backup

Your plan lives in one browser on one computer. Clearing browsing data deletes it, and private windows forget it.

**To back up:** choose the country, then **Plan**, **Export plan**. A file named like `catchment-plan-uk-2027-03-03.json` is saved, usually in Downloads. Keep a copy somewhere safe, for example each time you record a week. Each country is a separate file.

**To restore or move:** **Plan**, **Import plan**, and choose the file. Catchment shows what it holds and what it will replace, then asks. A file for another country switches to that country first. A file that is damaged or not a Catchment plan is refused and your plan is left alone.

The CSV from Reports is for spreadsheets. It cannot be imported.

## Two countries at once

Each country keeps its own plan, so you can run a British and a Spanish month side by side. Switch with the **Country** list. Limits, dates, checklist, posts and records never carry over, and **Reset plan** clears only the country on screen. If you move away from a week you have typed but not saved, for instance with the browser's Back button, it is kept until you close the page.

You can also open two tabs. Changes saved in one reach the other, and if both edited the same week, Catchment asks which to keep.

## Adapt the content

Most suggested wording can simply be overwritten on screen: business details, post text and ad copy. To change what Catchment suggests to everyone who uses your copy, edit the files in `src/content/` with a code editor or plain text editor, not a word processor.

| File | What it changes |
| --- | --- |
| `markets/uk.ts`, `es.ts`, `us.ts`, `ca.ts` | Area names, sample ads, post suggestions, the example business and legal notes |
| `setup.ts` | Setup wording, the checklist and what to supply |
| `calendar.ts` | Week themes, workflow, formats and publishing note |
| `creative.ts` | Creative wording, video timings, palette and content rules |
| `budget.ts` | Budget wording and rules |
| `reports.ts`, `overview.ts`, `areas.ts` | Wording on those screens |

The files ending `Map.ts` are generated, so do not edit them by hand. The browser tab title is in `index.html`.

For example, to change a post suggestion for the United Kingdom, open `src/content/markets/uk.ts`, find the line beginning `'w1-mon':` and change the text between the quotation marks. Save the file and the page updates while `npm run dev` is running. Keep the quotation marks and commas. Use the curly apostrophe (’) inside text, or it will end early.

Then stop the page with Ctrl+C and check your changes:

```bash
npm run typecheck
npm test
npm run build
```

If any reports an error, read the file name and line number in the message and fix that line. To redraw the sample ad pictures, see [Contributing](../CONTRIBUTING.md#sample-ads-and-maps).

## Keyboard use and accessibility

- **Tab** moves forward and **Shift+Tab** moves back. A ring shows where you are.
- The first Tab on the page reaches **Skip to content**. Press Enter to use it.
- **Space** selects or clears a checkbox. **Enter** or **Space** presses a button.
- In a row of joined buttons, such as **Show on map**, use the arrow keys.
- In the **Plan** menu, use the arrow keys, Home and End. **Escape** closes it.
- **Escape** closes a dialog or the phone menu. If a week has unsaved entries, you are asked before they are discarded.
- In a chart, Tab to it once, then use the arrow keys, Home and End to read each week. **Show as table** gives the same figures.
- The theme starts from your system's light or dark setting. Reduced motion is respected.

Catchment has not been formally audited for accessibility.

## Troubleshooting

**Your Node.js is too old.** `npm ci` warns `EBADENGINE Unsupported engine`, `npm run dev` may say that Vite requires a newer version, or `npm test` stops with `Unknown file extension ".ts"`. Run `node -v`, then install version 22.18 or newer.

**`Could not read package.json`.** The terminal is in the wrong folder. Open it in the folder that contains `package.json`. A ZIP sometimes unzips to a folder inside a folder.

**`'vite' is not recognized`.** (Or a similar "not found" message.) Run `npm ci` first.

**`Port 5173 is in use, trying another one...`** This is not an error. Another copy is probably running. Note that a plan saved at one address does not appear at another, so stop the other copy with Ctrl+C and start again to get your usual address.

**My plan has gone.** Check the **Country** list first. Then check you are using the same browser and the same address as before. Otherwise, import your last export.

**It says Not saved.** The browser is blocking or has run out of storage. Export the plan before closing the page.

**A message says the saved plan could not be read.** Use **Download old data** to keep the old text before you carry on.

**Open at full size shows nothing.** `index.html` has been moved without the `creative-assets` folder. Put them back side by side.

**A number is refused.** See [numbers in each country](#numbers-in-each-country). The stored value has not changed.

**Widening is not offered.** Read the list under **Not ready to widen** on the Areas screen.

**`Playwright is needed to export the ads and is not installed.`** Only needed to redraw the sample ads. Run `npm install --no-save playwright`, then `npm run creatives`.

## Glossary

| Term | Meaning |
| --- | --- |
| Qualified lead | A lead that meets the conditions you agreed for a realistic potential customer |
| Cost per qualified lead | Spend divided by qualified leads |
| Acquisition cost | Spend divided by new customers credited to the ads |
| ROAS | Return on ad spend: revenue credited to ads divided by what the ads cost. It is not profit |
| Link CTR | Link clicks divided by the number of times ads were shown |
| Landing page conversion | Leads divided by landing page views |
| Reach, impressions, frequency | The number of people who saw an ad, the number of times it was shown, and impressions divided by reach |
| Attribution | The rules used to decide which ad, if any, gets credit for a sale or lead |
| Spend ceiling | The most you will spend over the 28 days |
| Gate, or widening condition | What must be true before the plan reaches a wider area |
| Organic | Posts you publish without paying to promote them |
| Pixel | Code on a website that tells Meta what visitors do there, subject to their consent |
| Conversions API | A way to send the same kind of events to Meta from your server |
| Deduplication | Counting an event once when both the pixel and the Conversions API send it |
| UTM | Short labels added to a link so your analytics can tell where a visitor came from |
| Retargeting | Showing ads to people who have already visited or interacted with your business |
| Advantage+ | Meta's name for a range of its automated advertising features |
| CRM | Customer relationship management system, where you record leads and customers |
| CSV | A plain spreadsheet file |
