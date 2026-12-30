# AdScope design system

AdScope is a launch plan for someone about to spend money on local ads. The page has one job:
show what must be true before each step outward, from London to the South East to the rest of the UK.

## Idea

The logo is a scope. The plan is a scope widening. So the one bold element is a dot map of the UK
that lights up stage by stage. Everything else stays quiet: flat surfaces, hairlines, good type, space.
The navigation borrows from a London line diagram: one line, eight stops.

## Colour

All colour comes from CSS variables in `src/index.css`, exposed to Tailwind through `@theme inline`.
Components never contain hex values, `dark ?` ternaries or `dark:` variants. The theme is set by
`data-theme="dark"` on `<html>`.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `page` | `#EDF0F6` | `#0B1134` | Page background |
| `surface` | `#FFFFFF` | `#131A45` | Raised working areas: table, checklist, calendar |
| `sunken` | `#F5F7FB` | `#0F1640` | Wells inside a surface |
| `ink` | `#0B1134` | `#F2F4FC` | Main text |
| `muted` | `#4C5475` | `#AEB6D8` | Secondary text, at least 4.5:1 everywhere |
| `line` | `#D3D9E6` | `#2A3368` | Hairlines |
| `control` | `#7A83A3` | `#7A84B8` | Checkbox and input borders, at least 3:1 |
| `panel` | `#0B1134` | `#131A45` | Hero panel and ad preview |
| `on-panel` | `#FFFFFF` | `#FFFFFF` | Text on panel |
| `on-panel-muted` | `#B4BCDD` | `#B4BCDD` | Secondary text on panel |
| `lime` | `#C6FF2D` | `#C6FF2D` | Means "active, chosen or done", plus the one primary button |
| `on-lime` | `#0B1134` | `#0B1134` | Text on lime |
| `caution` | `#8A4B00` | `#FFC66B` | Caution icon and heading text only, never a filled box |

Lime is never text on a light surface and never decoration.

## Type

One family: **Cabin** (variable, weight and width), self-hosted. It descends from Edward Johnston's
lettering for the London Underground, which is why it is here. No monospace. Tabular figures in tables.

| Role | Size / line | Weight |
| --- | --- | --- |
| Display (h1 only) | clamp(2.75rem, 5.6vw, 5rem) / 0.98, tracking -0.03em | 700 |
| Section title (h2) | clamp(1.75rem, 2.6vw, 2.375rem) / 1.1, tracking -0.02em | 650 |
| Subheading (h3) | 1.125rem / 1.35 | 650 |
| Body | 1rem / 1.6 | 400 |
| Small | 0.875rem / 1.5 | 400 to 600 |

14px is the minimum size. Text measure stays under 70 characters. Everything is left aligned.

## Layout

```
>= 1200px
+--------------+--------------------------------------------------+
| logo         |  HERO PANEL  h1, lead, actions   |  dot map       |
| | Overview   |  [London][South East][UK]  gate  |  bleeds off    |
| o Setup      |--------------------------------------------------|
| | Strategy   |  four pending measures, one strip, hairlines     |
| | ...        |                                                  |
| status,theme |  section, 112px apart                            |
+--------------+--------------------------------------------------+
   240px fixed     fluid, max 1160px
Below 1200px the rail becomes a top bar with a menu button.
```

- Radius follows hierarchy: hero 28px, surface 16px, control 10px, small mark 4px. No pills except the status mark.
- No shadows. Depth comes from surface colour and hairlines.
- Never nest a bordered box in a bordered box. Group with space and rules first.
- Section headers are an h2 and at most one sentence. No eyebrows, no numbering, no badges.
- Numbers mark real sequences only (carousel frames, process steps, weeks).

## Behaviour

- Motion answers an action: the map lights the chosen stage from London outward (about 500ms), a tick draws,
  the active stop moves along the line. No entrance or scroll animation. `prefers-reduced-motion` removes it all.
- Focus is a 3px ring in `ink` (in `lime` on the panel), offset 3px.
- Touch targets are at least 44px. The page works at 360px wide with no horizontal page scroll.
- Icons are inline SVG, 1.75 stroke, from `src/components/icons.tsx`. No emoji.

## Words

Sentence case. Plain verbs. Every fact, condition and caveat in the plan stays: the product's honesty is its
character. Punctuation and joins may be tidied (no middle-dot chains, no "Label — fragment"), meaning may not.
Unknown values say "Pending". Never invent a number, result, client or testimonial.
