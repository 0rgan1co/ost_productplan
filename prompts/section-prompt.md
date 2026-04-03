# OST App — Section Implementation Prompt

Use this template to implement one section at a time. Replace `[SECTION]` with the target section name.

---

I need you to implement the **[SECTION]** section of the OST App — a product discovery tool based on the Opportunity Solution Tree framework by Teresa Torres.

## Context

- **Tech stack**: React + TypeScript + Vite + Tailwind CSS v4 + lucide-react + motion/react
- **Design system**: Red (primary), Slate (neutral), Nunito Sans + IBM Plex Mono fonts, dark-first
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **AI**: Claude Sonnet (`claude-sonnet-4-6`) via Anthropic SDK
- **Routing**: [YOUR ROUTING LIBRARY — e.g. React Router v6]

## Pre-built component

The `sections/[section-id]/components/` directory contains a ready-to-use React component. Your job is to **wire it up** — connect props to real Supabase data and real callbacks.

Component contract (from `sections/[section-id]/types.ts`):

```typescript
// Paste the relevant Props interface here
```

## What to implement

### 1. Data fetching

Wire the component's read props to real Supabase queries:

| Prop | Supabase table / query |
|------|------------------------|
| (fill in from the section's types) | |

Use `useEffect` + `useState` or your preferred data-fetching pattern (React Query, SWR, etc.).

### 2. Mutation callbacks

Wire each callback prop to a Supabase mutation:

| Callback | Operation |
|----------|-----------|
| (fill in from the section's types) | |

### 3. Navigation callbacks

Wire navigation props using your routing library:

| Callback | Route |
|----------|-------|
| (fill in from the section's spec) | |

### 4. Auth / role gating

- Current user available via `supabase.auth.getUser()`
- User's role for the current project comes from `project_members` table
- Conditionally render admin-only UI based on role

### 5. Realtime (optional)

Subscribe to table changes for live updates:
```typescript
supabase
  .channel('section-channel')
  .on('postgres_changes', { event: '*', schema: 'public', table: '[table]' }, handler)
  .subscribe()
```

## Domain rules to enforce

- `HypothesisStatus`: `'to do' | 'en curso' | 'terminada'` (never numeric)
- `EffortImpact`: `'bajo' | 'medio' | 'alto'` (never numeric)
- `EvidenceType`: `'cita' | 'hecho' | 'observacion'`
- Evidence `source` is **required** when type is `cita`
- Experiment `successCriterion` is **mandatory**
- Hypothesis has **only** `description` (no `title` field)
- Priority score = `SCORE[impact] / SCORE[effort]` where `SCORE = { bajo:1, medio:2, alto:3 }`
- AI evaluations are **append-only** (never update, always insert)
- `BusinessContext` is **per-project**, not global

## SQL schema reference

```sql
-- Key tables for this section (add relevant CREATE TABLE statements)
```

## Acceptance criteria

Use `sections/[section-id]/tests.md` as your checklist. Every item must pass before the section is considered done.

## Files to create / modify

```
src/
├── pages/[section-page].tsx       ← new page that renders the pre-built component
├── hooks/use-[section].ts         ← data fetching + mutation hooks
└── lib/supabase.ts                ← shared Supabase client (if not already exists)
```

Do not modify the pre-built component in `sections/[section-id]/components/` unless strictly necessary to fix a type error.
