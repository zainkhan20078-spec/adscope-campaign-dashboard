# AdScope

**A planning dashboard for the first month of a local paid-social launch.** AdScope puts the launch checklist, market roadmap, content calendar, creative brief, budget rules and weekly report template on one page.

[![CI](https://github.com/zainkhan20078-spec/adscope-campaign-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/zainkhan20078-spec/adscope-campaign-dashboard/actions/workflows/ci.yml)

Built with React 19, TypeScript, Vite and Tailwind CSS.

<p align="center">
  <a href="docs/media/demo.mp4"><img src="docs/media/demo.gif" width="900" alt="Captioned walkthrough of AdScope: ticking off launch prerequisites, planning four weeks of posts, searching the weekly report and switching to dark mode"></a>
</p>
<p align="center"><sub>24-second walkthrough. <a href="docs/media/demo.mp4">Watch it in full quality (MP4)</a>.</sub></p>

> AdScope is a planning prototype. It does not connect to Meta, spend money or report live results, and metrics stay marked as pending until real data exists.

## Features

- **Launch checklist** with eight prerequisites and a progress count
- **Expansion roadmap** from London to the South East to the UK, each stage with its own gate
- **Four-week calendar** with selectable posts and paired paid actions
- **Creative brief** plus two downloadable ad concepts
- **Weekly report template** with metric search and CSV export
- **Light and dark themes** and a responsive layout

## Screenshots

| Overview | Dark mode |
| --- | --- |
| ![Overview](docs/media/overview.png) | ![Dark mode](docs/media/dark-mode.png) |
| **Launch checklist** | **Content calendar and brief** |
| ![Launch checklist](docs/media/launch-checklist.png) | ![Content calendar and creative brief](docs/media/content-calendar.png) |
| **Weekly report** | **Handover and ad concepts** |
| ![Weekly report](docs/media/weekly-report.png) | ![Handover and ad concepts](docs/media/handover-creatives.png) |

## Run it locally

You need Node.js 22 or newer.

```bash
git clone https://github.com/zainkhan20078-spec/adscope-campaign-dashboard.git
cd adscope-campaign-dashboard
npm install
npm run dev
```

`npm run build` bundles the app's code and styles into one HTML file in `dist/`, with the ad images alongside it.

## Project structure

```
src/         React app
public/      Ad concepts shown in the dashboard
creatives/   Standalone ad templates (SVG and HTML)
scripts/     PNG generator for the ad templates
```

To regenerate the PNG ads, install the optional canvas package and run the script:

```bash
npm install --no-save canvas
npm run creatives
```

## Limitations

Checklist marks and calendar selections are held in memory and reset when the page reloads.

## License

- **Individuals:** free to use, change and share for personal, non-commercial purposes under the [PolyForm Noncommercial 1.0.0](LICENSE).
- **Businesses:** ask for permission or buy a commercial license before using it. See [business use](COMMERCIAL-LICENSE.md).
