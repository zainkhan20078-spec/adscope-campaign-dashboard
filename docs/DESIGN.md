# Catchment design system

A catchment is the area a business draws its customers from. Catchment is a working planner for the first
month of local paid social: set limits, prepare, publish, record each week, and widen the area only when the
numbers meet the condition agreed beforehand.

## Principles

1. **The tool is the page.** No slogans, hero panels or marketing copy. Every view opens on something to read or do.
2. **Every number is entered or calculated.** Never invented. Missing inputs show what is needed and link to it.
3. **Guidance sits beside the decision it affects**, in one or two sentences, not in walls of text.
4. **Quiet by default.** Colour marks state and data. If everything is grey except one thing, that thing matters.

## Colour

The palette comes from printed survey maps: white paper, dark ink, magenta boundaries, water blue.
Components use tokens only: no hex values, no `dark:` variants. Theme is `data-theme` on `<html>`.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `page` | `#FFFFFF` | `#14181C` | Main background |
| `chrome` | `#F4F6F7` | `#1A1F24` | Sidebar, table heads, wells |
| `raised` | `#FFFFFF` | `#1F252B` | Popovers, dialogs, inputs |
| `ink` | `#17202A` | `#EEF1F3` | Text and primary buttons |
| `muted` | `#55616D` | `#A7B1BA` | Secondary text |
| `line` | `#DCE1E5` | `#2F373F` | Hairlines |
| `control` | `#7B8794` | `#76828D` | Input borders (3:1) |
| `dot` | `#BDC3CA` | `#525B63` | Unlit map dots |
| `accent` | `#B0125B` | `#FF7DB4` | Current area, selection, active navigation |
| `accent-soft` | `#FBEAF2` | `#3A1C2B` | Selected row or cell background |
| `data` | `#1F6F9F` | `#5FB0DE` | Chart series |
| `data-soft` | `#CFE3EF` | `#24465A` | Remaining or comparison portion |
| `good` / `warn` / `bad` | `#1F7A45` / `#8F5600` / `#B3261E` | `#6CCB92` / `#F0B45B` / `#FF8A80` | Status, always with an icon and words |

## Type

**Source Sans 3** (variable), self-hosted. Built for interfaces, with true tabular figures. No second family, no monospace.

| Role | Size / line | Weight |
| --- | --- | --- |
| View title (h1) | 1.625rem / 1.25 | 600 |
| Section (h2) | 1.125rem / 1.4 | 600 |
| Figure | 1.75rem / 1.15, tabular | 600 |
| Body and controls | 0.9375rem / 1.5 | 400, 600 for emphasis |
| Small | 0.8125rem / 1.45 | 400 |

## Layout

- Sidebar 224px, content up to 1200px, left aligned, 32px gutters. Below 900px the sidebar becomes a top bar and menu.
- 4px spacing grid. 40px between sections, 12 to 16px inside groups. Controls are 36px high, 44px on touch.
- Radius: 6px for controls, 8px for panels, 2px for marks. Shadows only on popovers and dialogs.
- Structure comes from alignment, hairlines and space. A panel border is allowed for a table, chart or form,
  never around plain text, and never inside another panel. No card grids.
- Tables are the main form. Numbers align right with tabular figures; units go in the header.

## Data display

- One axis per chart. Thin marks, direct labels, recessive grid. Hover or focus reveals exact values. A table carries the same data.
- Targets are a dashed `ink` line labelled in words. Status colours are never used for a series.

## Maps and markets

- Each market (United Kingdom, Spain, United States, Canada) has its own dot map, currency, number format and sample material. The interface stays in English.
- Areas light in three stages: the start city or cities, the surrounding region or home states or provinces, then the whole country. An area being previewed is drawn fainter.
- Rings mark the start cities at the first stage only. On a preview of another stage they are not drawn.
- Framed insets hold the Canary Islands (same scale, moved), and Alaska and Hawaii (not to scale). Each map says what is approximate.

## Behaviour

- Edits save to this browser at once, with a quiet "Saved" state. Destructive actions are confirmed and can be undone where possible.
- Motion only answers an action, under 200ms, and stops with `prefers-reduced-motion`.
- Everything works by keyboard. Focus is a 2px `accent` ring with a 2px offset. Works at 360px wide and 200% zoom.

## Words

British spelling, sentence case, plain verbs. Buttons say what happens. Errors say how to fix it.
Example data is always labelled "Example data". Never imply a connection to Meta, an approval or a result that does not exist.
