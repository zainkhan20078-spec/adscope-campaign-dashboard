# Catchment

Catchment is a planner for the first month of local Facebook and Instagram ads: you set limits, record each week, and widen the area only when the numbers meet the condition you agreed beforehand.

**[Open Catchment](https://zainkhan20078-spec.github.io/catchment/)** in your browser. Nothing to install and no account.

[![CI](https://github.com/zainkhan20078-spec/catchment/actions/workflows/ci.yml/badge.svg)](https://github.com/zainkhan20078-spec/catchment/actions/workflows/ci.yml)

<p align="center">
  <a href="docs/media/demo.mp4"><img src="docs/media/demo.gif" width="900" alt="Captioned walkthrough: choosing a country, loading the example, recording a week, the figures updating, widening from London to the South East on the map, then the United States with twelve start cities ringed"></a>
</p>
<p align="center"><sub>Under 30 seconds. <a href="docs/media/demo.mp4">MP4 version</a>. The business shown is fictional.</sub></p>

## What it does and does not do

**It does** help you agree spending limits, work through a launch checklist, plan posts, record each week's figures, and decide whether to widen the area your ads reach.

**It does not** connect to Meta or any other service, publish, schedule or pay for an ad, control your spend, or collect results for you. You run the ads in Meta's own tools and type the figures in.

**Your data stays in your browser.** There is no account, and nothing you type is sent to a server, including on the website. Export a plan to keep a copy or to move it to another computer.

## Features

- A separate plan for each of four countries, in its own currency and number format
- Overview with key figures, next actions, spend against your ceiling and the current area
- Setup: business details, launch date, start cities (United States and Canada) and an eight-item launch checklist with owners and due dates
- Three-stage area map, with the conditions for widening and a way back to the previous area
- Budget limits, with the arithmetic that follows from them
- Four-week calendar of 16 posts and paid actions, each with a status and owner
- Draft ad copy, two sample ads for each sample language, a video outline and carousel frames
- Weekly records with totals, ratios, charts, CSV export and a printable report
- Export and import of the whole plan, example data, light and dark themes, and layouts for phones

## Four countries

| Country | Start area | Wider areas | Currency | Sample languages |
| --- | --- | --- | --- | --- |
| United Kingdom | London | South East, then rest of the UK | £ (pounds) | English (UK) |
| Spain | Madrid | Centro region, then rest of Spain | € (euros) | Spanish (Spain), with English glosses |
| United States | One to twelve of twelve cities | Home states, then rest of the US | US$ (US dollars) | English (US) |
| Canada | One to ten of ten cities | Home provinces, then rest of Canada | CA$ (Canadian dollars) | English (Canada), French (Canada) with English glosses |

## Screenshots

All show fictional example data.

| Overview | Weekly records |
| --- | --- |
| ![Overview with key figures, next actions and London lit on the map](docs/media/overview.png) | ![Reports with totals, the spend check and a table of three weeks](docs/media/reports.png) |
| **Start cities in the United States** | **Budget in Spain** |
| ![Areas view with New York, Los Angeles and Chicago ringed on a map of the United States](docs/media/areas-us.png) | ![Budget view with amounts in euros written the Spanish way](docs/media/budget-es.png) |
| **Calendar** | **Dark theme** |
| ![Four-week calendar with the status of each post](docs/media/calendar.png) | ![Areas view in the dark theme](docs/media/dark.png) |

![Three phone screens: the British overview, Canadian areas and Spanish reports in the dark theme](docs/media/phone.png)

## Run it

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
git clone https://github.com/zainkhan20078-spec/catchment.git
cd catchment
npm ci
npm run dev
```

Vite prints the local address, normally `http://localhost:5173`. The [user guide](docs/GUIDE.md) explains each step for people who have not used a terminal.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build into `dist/`: one HTML file with everything inlined, plus the sample ad PNGs |
| `npm run preview` | Serve the built `dist/` |
| `npm run typecheck` | Check types with TypeScript |
| `npm test` | Run the tests with Node's test runner |
| `npm run map` | Regenerate the map dots in `src/content/` |
| `npm run creatives` | Redraw the sample ad PNGs (needs Playwright, see [Contributing](CONTRIBUTING.md#sample-ads-and-maps)) |

CI runs `typecheck`, `test` and `build` on every push and pull request. Each change to `main` that passes is then published to the website.

## Project structure

```
src/
  app/          Shell, navigation, routes, theme and the plan menu
  components/   Shared pieces: map, charts and controls
  content/      Wording, market data and generated map dots
  domain/       Pure logic: figures, budgets, dates, gates and validation
  state/        Plans in memory and in the browser's storage
  views/        One folder of pieces for each screen
creatives/      Sources for the sample ads
public/         Exported ad PNGs
scripts/        Map and ad generators
tests/          Tests
docs/           User guide, design system and media
```

Built with React 19, TypeScript, Vite and Tailwind CSS 4.

## How it works

**Logic is separate from the screen.** The files in `src/domain/` are plain functions: they take a plan and a date and return figures and judgements. They have their own tests.

**One plan per country.** Each is saved under its own key in the browser's local storage, so a figure in pounds never meets one in euros, and changing one plan cannot touch another. The same format is used for export and import, and imported files are checked before anything is replaced.

**The widening rule.** Every area has conditions. All must be met before Catchment offers to widen, and nothing moves until you confirm.

| From | Conditions |
| --- | --- |
| Start area | You confirm tracking is reliable; the last two complete weeks are consecutive and each within your target cost per qualified lead |
| Region | The same two-week test in the region; you confirm sales capacity can take more leads |
| Whole country (to stay viable) | You confirm the economics hold; sales and revenue are recorded; acquisition cost, where it can be worked out, is within your maximum |

In the current area, recorded spend over the ceiling, or a spend check that is not clear, also blocks widening. The check flags spend of at least twice the target cost since the last qualified lead. Weeks before launch never count. After you widen, return, or change start cities once weeks are recorded, only weeks from that week onwards count for the current and later areas.

## Limitations

- Figures are typed in by you; nothing is imported from Meta or a CRM.
- Data lives in one browser on one computer. Clearing site data removes it, so export a copy.
- With several start cities, results are recorded for them as one group, not city by city.
- The four countries are built in. Another needs [code changes](CONTRIBUTING.md#add-a-market).
- The interface is in English. Sample copy and artwork are written for a local ads service, and are drafts, not approved ads.
- Map outlines are approximate in places, Alaska and Hawaii are not to scale, and no map is a targeting boundary.
- The notes on advertising rules are a starting point, not legal advice.

## Documentation

- [User guide](docs/GUIDE.md)
- [Design system](docs/DESIGN.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)

## Credits

- Map data: [world-atlas](https://github.com/topojson/world-atlas) and [us-atlas](https://github.com/topojson/us-atlas). Each licence file reads "Copyright 2013-2019 Michael Bostock" and grants permission to use, copy, modify and distribute the software, provided that the copyright notice and permission notice appear in all copies.
- Typeface: Source Sans 3. Its licence file reads "Copyright 2010-2020 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'", notes that Source is a trademark of Adobe, and licenses the font under the SIL Open Font License, Version 1.1.

## License

- **Individuals:** free to use, change and share for personal, non-commercial purposes under the [PolyForm Noncommercial 1.0.0](LICENSE).
- **Businesses:** ask for permission or buy a commercial license before using it. See [business use](COMMERCIAL-LICENSE.md).
