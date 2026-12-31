# Changelog

All notable changes to Catchment (called AdScope before 1.0.0) are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- A public website at https://zainkhan20078-spec.github.io/catchment/, published from `main` after the checks pass.

## [1.0.0] - 2026-12-30

### Added

- A working planner in place of the one-page plan, with seven screens: Overview, Setup, Areas, Budget, Calendar, Creative and Reports.
- Separate plans for the United Kingdom, Spain, the United States and Canada, each with its own currency, number format, sample material and notes on advertising rules.
- Start cities for the United States and Canada, and dot maps for all four countries.
- Entry of business details, limits, checklist owners and dates, post text and status, and ad copy, saved in the browser.
- Weekly records with totals, ratios, charts, a spend check, CSV export and a printable report.
- Conditions for widening the area, with confirmation, return and undo.
- Plan export and import, example data, and protection for unreadable or conflicting saved data.

### Changed

- Renamed from AdScope to Catchment.
- New design system, set in Source Sans 3, with magenta marking the current area and selection.
- New sample ads for each market.
- The weekly report is filled in within the app. The CSV now holds your recorded figures.

### Removed

- The single scrolling page, its navigation rail and metric search.
- The blank CSV template.
- The two earlier ad concepts and their source pages.
- The Cabin typeface.

### Fixed

- Entries are no longer lost on reload: checklist marks, choices and records are saved.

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
