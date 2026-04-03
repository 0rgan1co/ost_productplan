# OST App — Typography Guide

## Fonts

| Role | Font | Weights | Usage |
|------|------|---------|-------|
| Heading & Body | Nunito Sans | 300, 400, 600, 700, 800 | All UI text |
| Mono | IBM Plex Mono | 400, 500, 600 | Labels, badges, codes, counters, timestamps |

## Import (Google Fonts)

Add to your `index.html` `<head>` or global CSS:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,300;0,6..12,400;0,6..12,600;0,6..12,700;0,6..12,800;1,6..12,400;1,6..12,600&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

Or via CSS `@import`:

```css
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,300;0,6..12,400;0,6..12,600;0,6..12,700;0,6..12,800;1,6..12,400;1,6..12,600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
```

## Tailwind CSS v4 Configuration

In your main CSS file (e.g., `index.css`):

```css
@import "tailwindcss";

/* Font family utilities */
@theme {
  --font-sans: 'Nunito Sans', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, 'Courier New', monospace;
}
```

Then apply via utility classes:
```
font-sans   → Nunito Sans (heading, body)
font-mono   → IBM Plex Mono
```

For inline IBM Plex Mono in JSX (common pattern in components):
```jsx
className="font-['IBM_Plex_Mono']"
```

## Usage Patterns

### Page headings
```
text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight
```

### Section headings
```
text-lg font-bold text-slate-800 dark:text-slate-100
text-sm font-semibold text-slate-700 dark:text-slate-300
```

### Body text
```
text-sm text-slate-600 dark:text-slate-300 leading-relaxed
text-sm text-slate-500 dark:text-slate-400
```

### Labels / badges (IBM Plex Mono)
```
text-xs font-semibold font-['IBM_Plex_Mono'] uppercase tracking-wider text-slate-400
text-[11px] font-semibold font-['IBM_Plex_Mono'] px-2.5 py-0.5 rounded-full
text-[10px] font-medium font-['IBM_Plex_Mono'] uppercase tracking-wider
```

### Timestamps / metadata
```
text-[10px] text-slate-400 font-['IBM_Plex_Mono']
text-xs text-slate-400 dark:text-slate-500 font-['IBM_Plex_Mono']
```

### Navigation
```
text-sm font-semibold font-sans
```

## Scale Reference

| Tailwind | px | Use case |
|----------|----|---------|
| `text-[10px]` | 10 | Mono labels, metadata, tracking-wider uppercase |
| `text-[11px]` | 11 | Role badges, small mono labels |
| `text-xs` | 12 | Small body, source citations, timestamps |
| `text-sm` | 14 | Primary body text, buttons, nav items |
| `text-base` | 16 | Opportunity titles in detail view |
| `text-lg` | 18 | Section headings |
| `text-xl` | 20 | Priority scores |
| `text-2xl` | 24 | Page headings |
