# Light Theme Redesign Design

## Goal

Change the portfolio from a dark violet theme to a warm light theme with an orange accent, matching the reference screenshots (a near-white warm gradient background). Keep the glossy cursor effect and the cursor bubble trail. This is a color change only. Typography, layout, copy, and navigation structure are out of scope.

## Palette

The reference background was sampled from three screenshots with Digital Color Meter: `#F8F7F3`, `#F8F7F4`, `#F7F6F2`. The values differ by 2–3 levels per channel, so the reference uses a very subtle linear gradient. These are sampled screen values, not the reference site's source colors.

| Role | Current | New |
| --- | --- | --- |
| Card background | `#17191e` | `linear-gradient(135deg, #F8F7F4, #F7F6F2)` |
| Outer background (desktop) | `#717b90` | `#D8D5CC` |
| Mobile background | `#17191e` | same gradient as the card |
| Primary text | `white` | `#1C1B19` |
| Secondary text | `slate-300` | `#5E5B54` |
| Muted text | `slate-400/500` | `#8A867D` |
| Accent | `violet-300` `#c4b5fd` | `#FF5A1F` (training-cone orange) |
| Hairline borders | `white/10` | `#1C1B19` at 10% |

Define these as CSS custom properties in `src/style.css` (`--bg-a`, `--bg-b`, `--bg-outer`, `--ink`, `--ink-2`, `--ink-3`, `--accent`, `--line`) and expose them to Tailwind with `@theme`, so components stop using hardcoded hex values and palette classes.

`#D8D5CC` is a starting value and is tuned by eye in the browser.

## Frame

Keep the rounded card (`lg:rounded-[3rem]`), border, and shadow on the outer background. Recolor only: card uses the gradient, border uses `--line`, shadow is lightened (`black/35` → about `black/12`) because a heavy shadow looks dirty on a light outer background.

## Glossy effect

Keep the mechanism: a radial highlight that follows the cursor plus a linear sheen whose angle follows pointer direction, both in `PortfolioHero.vue` (`.surface-gloss`).

The current highlight is white at 1.5% opacity, which is invisible on a cream surface. Change it to:

- Radial highlight: white at roughly 45–60% opacity at the center, fading to transparent by 70%.
- Linear sheen: a thin white band at roughly 35–50% opacity, plus an orange-tinted shadow band at roughly 3–4% opposite it for depth.

These opacity values are starting points and are tuned by eye in the browser. The effect must stay subtle: it should read as a sheen, not a spotlight.

## Cursor bubble trail

Kept. Change the `.trail-bubble` gradient from violet (`#ddd6fe` → `#7c3aed`) to orange (`#FFB08A` → `#FF5A1F`).

## Navigation rail

- Icons use `--ink-3`, hover uses `--ink` with a `--ink` 6% background.
- The active item (`aria-pressed="true"`) uses `--accent`. Currently the active state has no distinct style, so this adds one. The `aria-label` and `aria-pressed` attributes are unchanged.
- Tooltip: `--ink` background with `--bg-a` text.
- Focus ring: `--accent`.

## Page components

Recolor `ExperiencePage`, `EducationPage`, `CertificationPage`, `SkillsPage`, and `ProjectsPage`:

- Replace `text-white`, `text-slate-*`, `text-violet-*`, `border-white/*`, and `bg-white/*` with the new tokens.
- Skill bubbles and project cards currently use translucent white on dark. On the light theme they use white-to-cream fills with a `--line` border and a soft shadow so they separate from the background.
- Project cards keep the five `tone` hues (violet, cyan, emerald, amber, rose) as a mechanism, retuned to light tinted surfaces with dark text. The exact tints are chosen while viewing the cards in the browser.
- Any text on a colored surface must keep at least 4.5:1 contrast.

## Profile photo

`/profile/new-profile.png` is a transparent cutout (314×327, alpha channel confirmed). Keep it as is. Change the bottom fade overlay in `PortfolioHero.vue` from `#17191e` to the card background. If the low resolution shows jagged edges on the cream background, report it instead of editing the image.

## Out of scope

- Fonts, type scale, copy, and layout.
- Removing or restyling the bubble trail beyond its color.
- Navigation structure, routing, and section content.
- Rewriting the Skills physics.

## Verification

- Run `npm run build` and confirm there are no type errors.
- Open the site in a browser and check each of the six views at desktop and mobile widths.
- Confirm the gloss is visible on the cream surface and that the bubble trail follows the cursor in orange.
- Confirm no leftover dark-theme colors: `grep` for `#17191e`, `#717b90`, `violet-`, `text-white`, `white/` across `src/`.
- Confirm text contrast on the card background and on colored project cards.
