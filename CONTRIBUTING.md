# Contributing to Catchment

## Setup

You need Node.js 22.18 or newer. In your copy of the repository:

```bash
npm ci
npm run dev
```

The [user guide](docs/GUIDE.md#get-it-running) explains each step.

## Before you open a pull request

```bash
npm run typecheck
npm test
npm run build
```

CI runs the same three. Also look at your change in light and dark, on a wide window and at 360px, using only the keyboard, and in a country that writes numbers differently (Spain).

## Where things live

| Path | Contents |
| --- | --- |
| `src/domain/` | Pure logic: plan shape, figures, budgets, dates, widening conditions, validation and CSV rows. No React |
| `src/state/` | The plans in memory, undo and browser storage |
| `src/content/` | Wording and data. `markets/` holds one file per country |
| `src/views/` | One component per screen, with a folder of its parts |
| `src/components/` | Shared pieces, including `ui/` controls, `charts/` and the map |
| `src/app/` | Shell, navigation, routes, theme and the plan menu |
| `src/lib/` | File download and CSV text |
| `src/index.css` | Colour, type and radius tokens |
| `creatives/`, `public/creative-assets/` | Sample ad sources and exported PNGs |
| `scripts/` | Map and ad generators |
| `tests/` | Tests, run by Node's test runner |
| `docs/` | User guide, design system and media |

Keep calculations in `src/domain/` and test them there.

## Sample ads and maps

`npm run map` rewrites the map dot files in `src/content/` from `world-atlas` and `us-atlas`. Do not edit those files by hand.

`node creatives/make-maps.mjs` draws the maps used in the Spanish, American and Quebec French ads. `npm run creatives` renders the ten ads (a pair for each of the five sample languages) from `creatives/ads.js` into `public/creative-assets/`. It needs Playwright, which is not a project dependency:

```bash
npm install --no-save playwright
npm run creatives
```

It uses Edge or Chrome. With neither, run `npx playwright install chromium` first. Keep the alt text in `creatives/alt.json` and the market files in step with the pictures.

## Add a market

1. In `src/content/markets/types.ts`, add the id to `MarketId`, and any new currency code, currency label or sample locale.
2. Add `src/content/markets/<id>.ts` with its three areas, sample material (with an English gloss for any other language), artwork, example business and legal notes from official sources.
3. Add it to `MARKET_IDS` and `markets` in `markets/index.ts`.
4. Add its number rules to `rules` in `src/domain/format.ts`, and its city list (or an empty one) to `options` in `src/domain/market.ts`.
5. Draw its map in `scripts/generate-map.mjs`, then add it to `areaDrawing` in `src/content/areaMaps.ts` and a note to `mapNotes` in `src/content/areas.ts`. If it plans by city, check the wording in `mapLabel` there.
6. Add its ads to `creatives/ads.js`, `scripts/export-ads.mjs` and `creatives/alt.json`, and import the PNGs in `src/views/creative/Ads.tsx`.
7. Run the three checks. The market tests cover every entry in `MARKET_IDS`.

Saved plans carry a format version. If you change the plan's shape, older saved plans and exports must still open.

## Design rules in brief

The full system is in [docs/DESIGN.md](docs/DESIGN.md).

- Colours come from CSS variables. No hex values or `dark:` variants in components.
- One typeface, Source Sans 3.
- Every number is entered or calculated. Never invent one, or imply a connection to Meta or an approval.
- Controls are 44px on touch, and the app works at 360px wide.
- Motion only answers an action, and respects reduced motion.
- Sentence case and British spelling in the interface.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): a type, an optional scope, then a short description.

```
feat(reports): add a column for refunds
fix(calendar): keep the open post in view
docs(guide): explain how to add a market
```

## Licence

Catchment is under the [PolyForm Noncommercial License 1.0.0](LICENSE), and business use needs written permission or a paid commercial licence first, as set out in [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
