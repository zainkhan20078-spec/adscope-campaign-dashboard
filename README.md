# AdScope

AdScope is a one-page dashboard for planning the first month of Facebook and Instagram ads for a local business, starting in London.

[![CI](https://github.com/zainkhan20078-spec/adscope-campaign-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/zainkhan20078-spec/adscope-campaign-dashboard/actions/workflows/ci.yml)

<p align="center">
  <a href="docs/media/demo.mp4"><img src="docs/media/demo.gif" width="900" alt="Captioned walkthrough of AdScope: the map lighting London, the South East and the UK, marking prerequisites, selecting a calendar post, searching the weekly report and switching to dark mode"></a>
</p>
<p align="center"><sub>24-second walkthrough. <a href="docs/media/demo.mp4">MP4 version</a>.</sub></p>

> AdScope is a planning prototype. It does not connect to Meta, spend money or report live results, and metrics stay marked as pending until real data exists.

## Features

- **Expansion map** that lights London, then the South East, then the rest of the UK, with the condition for moving on from each stage. Region outlines are approximate.
- **Launch checklist** with eight prerequisites and a count of those marked
- **Campaign structure** showing the three geographic stages and the gates between them
- **Four-week calendar** of organic posts and paid actions, each of which can be selected for review
- **Creative brief** with an ad preview, video outline and carousel plan
- **Budget and optimisation rules**, including the formulas for the main cost and return measures
- **Weekly report template** with metric search and CSV download
- **Two draft ad concepts** as 1080 x 1350 PNG downloads
- **Light and dark themes** that start from your system setting, with a toggle
- **Responsive layout** with a section rail on wide screens and a menu on narrower ones

## Screenshots

| Overview | Dark mode |
| --- | --- |
| ![Overview with London lit on the dot map](docs/media/overview.png) | ![Dark theme with the whole UK lit on the dot map](docs/media/dark-mode.png) |
| **Launch checklist** | **Content calendar** |
| ![Launch checklist with three of eight items marked](docs/media/launch-checklist.png) | ![Four-week calendar with one post selected](docs/media/content-calendar.png) |
| **Weekly report template** | **Ad concepts** |
| ![Weekly report template with every metric pending](docs/media/weekly-report.png) | ![Two draft ad concepts with download buttons](docs/media/handover-creatives.png) |

![Three phone views: the overview, the launch checklist and the map in dark mode](docs/media/mobile.png)

## Documentation

- [User guide](docs/GUIDE.md): set up AdScope and use each part of the plan, or adapt it
- [Design system](docs/DESIGN.md): colour, type, layout and wording rules
- [Changelog](CHANGELOG.md): what changed in each version
- [Contributing](CONTRIBUTING.md): checks and conventions for pull requests

## Run it locally

You need Node.js 22.18 or newer.

```bash
git clone https://github.com/zainkhan20078-spec/adscope-campaign-dashboard.git
cd adscope-campaign-dashboard
npm ci
npm run dev
```

Vite prints the local address, normally `http://localhost:5173`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build into `dist/`: one HTML file with the code, styles and font inlined, plus the ad PNGs |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run typecheck` | Check types with TypeScript |
| `npm test` | Run the tests with Node's test runner |
| `npm run map` | Regenerate the map dots |
| `npm run creatives` | Regenerate the ad PNGs (needs Playwright, see below) |

CI runs `typecheck`, `test` and `build` on every push and pull request.

## Project structure

```
src/
  components/   Shared interface pieces, including the map and navigation
  content/      The plan's text and data, including the generated map dots
  hooks/        Theme, active section and menu dismissal
  lib/          CSV download
  sections/     One component per part of the page
creatives/      HTML and CSS sources for the two ad concepts
public/         Exported ad PNGs
scripts/        Map and ad generators
tests/          Data and CSV tests
docs/           User guide, design notes and media
```

Built with React 19, TypeScript, Vite and Tailwind CSS 4.

## How the design works

The one bold element is a dot map of the UK that widens stage by stage, like a scope. The rest uses flat surfaces and hairlines, one typeface, and a navigation rail drawn as a line with eight stops. Lime means active, chosen or done, and marks the primary action. Colours are CSS variables, so both themes share the same components. The full system is in [docs/DESIGN.md](docs/DESIGN.md).

## Regenerating the map and ads

Run `npm ci` first.

**Map.** `npm run map` reads the UK outline from `world-atlas` and rewrites `src/content/ukMap.ts`. The London and South East outlines are hand-entered approximations in `scripts/generate-map.mjs`.

**Ads.** The export uses Playwright, which is not a project dependency:

```bash
npm install --no-save playwright
npm run creatives
```

This renders the files in `creatives/` to `public/creative-assets/` using Edge or Chrome. With neither installed, run `npx playwright install chromium` first.

## Limitations

- Nothing is saved. Checklist marks, the selected post, the map stage and the theme choice reset when the page reloads.
- The plan's content is fixed in `src/content/` and cannot be edited in the page.
- The CSV is a blank template: every value reads "Pending".
- The ad concepts are drafts and are not approved for publishing.
- Map region outlines are approximate and are not a targeting boundary.

## Credits

- Map data: [world-atlas](https://github.com/topojson/world-atlas), a TopoJSON redistribution of [Natural Earth](https://www.naturalearthdata.com/) vector data. Its licence file reads "Copyright 2013-2019 Michael Bostock" and grants permission to use, copy, modify and distribute the software, provided that notice and the permission notice appear in all copies.
- Typeface: [Cabin](https://github.com/impallari/Cabin), Copyright 2018 The Cabin Project Authors, licensed under the SIL Open Font License 1.1.

## License

- **Individuals:** free to use, change and share for personal, non-commercial purposes under the [PolyForm Noncommercial 1.0.0](LICENSE).
- **Businesses:** ask for permission or buy a commercial license before using it. See [business use](COMMERCIAL-LICENSE.md).
