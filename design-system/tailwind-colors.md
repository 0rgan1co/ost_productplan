# OST App — Tailwind Color Reference

Design system: **Paradigma**. All colors use Tailwind CSS v4 built-in utilities — no custom configuration required.

## Palette Overview

| Role | Tailwind Scale | Usage |
|------|----------------|-------|
| Primary | `red` | CTAs, active nav, badges (admin), status (activa), accents |
| Secondary | `rose` | Warm accents, experiment impact indicators |
| Neutral | `slate` | Backgrounds, borders, text, surfaces |

---

## Primary — Red

Used for: primary buttons, active navigation items, admin role badge, opportunity status "activa", AI evaluation accent, top experiment rank #1.

```
red-50   — light tinted backgrounds (hover states, badges bg light)
red-100  — subtle tints
red-200  — borders on tinted cards
red-300  — dashed borders
red-400  — icons, dot indicators
red-500  — PRIMARY — buttons, active nav bg text, status dot
red-600  — button hover state
red-700  — dark backgrounds
red-800  — deeper dark
red-900  — dark mode deep background accents
red-950  — dark mode tinted backgrounds
```

### Key combos
```
Button primary:         bg-red-500 hover:bg-red-600 text-white
Active nav item:        bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400
Admin role badge:       bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400
Status activa:          bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400
Logo mark:              bg-red-500
Input focus ring:       focus:ring-red-400
```

---

## Secondary — Rose

Used for: experiment status "en curso", impact indicators, warm secondary accents.

```
rose-50  — light tinted backgrounds
rose-400 — icon color, dot scale filled
rose-500 — secondary accent
rose-600 — hover
rose-950 — dark mode tinted bg
```

### Key combos
```
Experiment status en curso:  bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400
Impact dot scale:            bg-rose-400 dark:bg-rose-500
```

---

## Neutral — Slate

Used for: all backgrounds, surfaces, borders, secondary text.

```
slate-50   — light mode page background, subtle hover backgrounds
slate-100  — light mode input backgrounds, badges
slate-200  — light mode borders, dividers
slate-300  — inactive dots, light text
slate-400  — muted text, icons, placeholder text
slate-500  — secondary text
slate-600  — body text (light mode)
slate-700  — strong text (light mode)
slate-800  — dark mode input backgrounds, secondary surfaces
slate-900  — dark mode card/surface background
slate-950  — dark mode page background (primary)
```

### Key combos
```
Page bg dark:            bg-slate-950
Page bg light:           bg-slate-50
Card/surface dark:       bg-slate-900
Card/surface light:      bg-white
Sidebar bg dark:         bg-slate-900
Border light:            border-slate-200
Border dark:             border-slate-800
Body text light:         text-slate-600 dark:text-slate-300
Heading light:           text-slate-900 dark:text-slate-50
Muted text:              text-slate-400 dark:text-slate-500
Input bg:                bg-slate-50 dark:bg-slate-800
```

---

## Status & Role Colors (Summary)

| Status/Role | Light | Dark |
|-------------|-------|------|
| activa | `bg-red-50 text-red-600` | `bg-red-950 text-red-400` |
| descartada | `bg-slate-100 text-slate-400` | `bg-slate-800 text-slate-500` |
| admin | `bg-red-50 text-red-600` | `bg-red-500/10 text-red-400` |
| usuario | `bg-slate-100 text-slate-600` | `bg-slate-700 text-slate-300` |
| viewer | `bg-slate-50 text-slate-400` | `bg-slate-800 text-slate-500` |
| to do | `bg-slate-100 text-slate-500` | `bg-slate-800 text-slate-400` |
| en curso (hypothesis) | `bg-red-50 text-red-600` | `bg-red-950/60 text-red-400` |
| en curso (experiment) | `bg-rose-50 text-rose-600` | `bg-rose-950/60 text-rose-400` |
| terminada | `bg-slate-100 text-slate-400` | `bg-slate-800 text-slate-500` |
