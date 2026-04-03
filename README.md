# OST App — Product Plan Export

## What is this?

This package is a UI design handoff for **OST App**, a product discovery tool based on the Opportunity Solution Tree framework by Teresa Torres. It contains all the components, types, sample data, and implementation instructions needed to build the app in a separate codebase.

## Quick Start

### Option A — Full implementation (one shot)
Copy the contents of `prompts/one-shot-prompt.md` into your coding agent. It includes all context and instructions to build the complete app in one session.

### Option B — Section by section (incremental)
Use `prompts/section-prompt.md` as a template. Fill in the section name and paste the relevant instructions from `instructions/incremental/`.

## Package Contents

```
product-plan/
├── README.md                      ← this file
├── product-overview.md            ← product summary and key features
├── prompts/
│   ├── one-shot-prompt.md         ← ready-to-use full implementation prompt
│   └── section-prompt.md          ← template for section-by-section
├── instructions/
│   ├── one-shot-instructions.md   ← all milestones combined
│   └── incremental/
│       ├── 01-shell.md            ← AppShell, MainNav, UserMenu
│       ├── 02-projects.md         ← Projects list, cards, members drawer
│       ├── 03-ost-tree.md         ← OST Tree with list/visual modes
│       ├── 04-opportunity-detail.md ← Evidence, hypotheses, experiments
│       ├── 05-ai-evaluation.md    ← Claude evaluation + chat
│       └── 06-business-context.md ← Business context editor
├── design-system/
│   ├── tokens.css                 ← CSS custom properties
│   ├── tailwind-colors.md         ← Color palette reference
│   └── fonts.md                   ← Typography guide
├── data-shapes/
│   ├── README.md                  ← Data model overview
│   └── overview.ts                ← All TypeScript interfaces
├── shell/
│   ├── README.md
│   └── components/
│       ├── AppShell.tsx
│       ├── MainNav.tsx
│       ├── UserMenu.tsx
│       └── index.ts
└── sections/
    ├── projects/                  ← Section 1
    ├── ost-tree/                  ← Section 2
    ├── opportunity-detail/        ← Section 3
    ├── ai-evaluation/             ← Section 4
    └── business-context/          ← Section 5
```

## Tech Stack (recommended)

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (no tailwind.config.js)
- **Backend**: Supabase (PostgreSQL + RLS + Realtime + Auth)
- **AI**: Claude Sonnet (`claude-sonnet-4-6`) via Anthropic SDK
- **Auth**: Google OAuth via Supabase Auth
- **Dependencies**: lucide-react, motion/react (framer-motion v11+)

## Design System

- **Primary accent**: Red (`red-500`)
- **Secondary accent**: Rose (`rose-500`)
- **Neutrals**: Slate
- **Font heading/body**: Nunito Sans (Google Fonts)
- **Font mono**: IBM Plex Mono (Google Fonts)
- **Default mode**: Dark (`slate-950` background)
- **Light mode**: `slate-50` background

## Key Domain Rules

- Hypothesis has only a `description` field — no separate title
- Experiment `effort` and `impact` use enum: `'bajo' | 'medio' | 'alto'` (NOT numeric 1-5)
- ExperimentStatus: `'to do' | 'en curso' | 'terminada'`
- Evidence type `cita` requires a `source` field (mandatory)
- BusinessContext is per-project (has `project_id`), not global
- AIEvaluation is append-only (immutable audit trail)
- Roles per project: `admin | usuario | viewer` with RLS enforcement
