# Changelog

All notable changes to AdScope are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-30

### Added

- A dot map of the UK that lights London, the South East and the rest of the UK stage by stage.
- A navigation rail on wide screens, drawn as a line with eight stops, and a menu on narrower ones.
- Data and CSV tests, run in CI.
- HTML and CSS sources for the two ad concepts, exported with `npm run creatives`, and `npm run map` to regenerate the map.
- A design system document, a user guide with screenshots, a contributing guide and this changelog.

### Changed

- Redesigned the dashboard, with a distinct layout for each section and theme colours shared by light and dark.
- Set the page in Cabin, served with the app.
- Moved the plan's text into typed files in `src/content/` and split the page into components.
- Redrew the two ad concepts.
- The theme now starts from the system setting.
- Node.js 22.18 or newer is required.
- Rewrote the README and replaced its screenshots and walkthrough.

### Removed

- The earlier ad creative pages, SVG files and the `generate-ads.cjs` script, which did not produce the PNGs the app showed.

### Fixed

- Unreadable text in the dark theme.
- Ad image paths that started from the site root.
- A blank report when a search matched nothing.

## [0.1.0] - 2026-12-24

### Added

- The initial one-page launch plan: overview, launch checklist, campaign structure, four-week calendar, creative brief, budget rules, weekly report template with CSV download, and handover with two ad concepts.
- Light and dark themes.
- PolyForm Noncommercial licence and a note on business use.
- Typecheck script, CI workflow, README, screenshots and a demo recording.
