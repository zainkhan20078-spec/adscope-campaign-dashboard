# Contributing to AdScope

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

CI runs the same three. Also look at your change in light and dark, on a wide and a narrow window, and using only the keyboard.

## Where things live

| Path | Contents |
| --- | --- |
| `src/content/` | The plan's text and data. Change wording here |
| `src/sections/` | One component per part of the page |
| `src/components/`, `src/hooks/`, `src/lib/` | Shared pieces, behaviour and CSV download |
| `src/index.css` | Colour, type and radius tokens |
| `creatives/`, `public/creative-assets/` | Ad sources and exported PNGs |
| `scripts/` | Map and ad generators |
| `tests/` | Data and CSV tests |
| `docs/` | User guide, design system and media |

## Design rules in brief

The full system is in [docs/DESIGN.md](docs/DESIGN.md).

- Colours come from CSS variables. No hex values or `dark:` variants in components.
- Lime means active, chosen or done, and marks the one primary button.
- One typeface, Cabin. Nothing smaller than 14px.
- No shadows, and no bordered box inside a bordered box.
- Motion only answers an action, and respects reduced motion.
- Touch targets are at least 44px, and the page works at 360px wide.
- Sentence case and British spelling. Unknown values say "Pending". Never invent a number, result or testimonial, or drop a caveat.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): a type, an optional scope, then a short description.

```
feat(report): add a placeholder row for refunds
fix(calendar): keep the selected entry clear of the phone detail bar
docs(guide): explain how to replace the ad concepts
test: check that every checklist item has a detail line
```

## Licence

AdScope is under the [PolyForm Noncommercial License 1.0.0](LICENSE), and business use needs written permission or a paid commercial licence first, as set out in [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
