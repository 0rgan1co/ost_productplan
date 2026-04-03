# OST App — One-Shot Implementation Prompt

Copy and paste this entire prompt into your coding agent to implement the complete OST App UI.

---

I need you to build a React + TypeScript application called **OST App** — a product discovery tool based on the Opportunity Solution Tree framework by Teresa Torres.

Before building, please ask me:
1. What routing library should I use? (React Router v6, TanStack Router, Next.js App Router, or other)
2. Should I wire up the Supabase backend, or build UI-only with mock data first?
3. Should I configure Google OAuth via Supabase Auth, or stub the auth flow for now?
4. Are there any existing component libraries I should integrate (shadcn/ui, Radix, etc.)?

Once you have my answers, implement the app following these specifications:

## Tech Stack
- React + TypeScript + Vite
- Tailwind CSS v4 (NO tailwind.config.js — use @theme in CSS)
- lucide-react for icons
- motion/react (framer-motion v11+) for animations
- Supabase for backend (PostgreSQL + RLS + Realtime + Auth)
- Anthropic SDK for Claude Sonnet (`claude-sonnet-4-6`) AI evaluations

## Design System
- **Primary**: red (red-500 accent, red-600 hover)
- **Secondary**: rose (rose-500 warm accent)
- **Neutral**: slate
- **Font heading/body**: Nunito Sans (Google Fonts)
- **Font mono**: IBM Plex Mono (Google Fonts)
- **Default mode**: Dark (slate-950 background)
- **Light mode**: slate-50 background
- Support full dark/light mode with `dark:` variants

## Product Overview

OST App allows product teams to:
- Manage multiple projects with roles (admin/usuario/viewer)
- Build and navigate an Opportunity Solution Tree visually
- Manage evidence (cita/hecho/observacion), hypotheses, and experiments per opportunity
- Get AI evaluations from Claude Sonnet with conversation refinement
- Configure strategic business context that feeds AI evaluations

## Authentication
Google OAuth only via Supabase Auth. No email/password registration.

## Application Shell

Sidebar layout (AppShell component):
- Fixed sidebar ~220px on desktop, icon-only 64px on tablet, hidden on mobile
- Mobile: header with hamburger + drawer overlay
- Logo: red rounded square with GitBranch icon + "OST App" text
- "Todos los proyectos" button above nav
- Main navigation in sidebar body
- UserMenu (avatar + name + logout) at sidebar bottom

Navigation routes:
- `/projects` — Projects list (entry point)
- `/ost-tree` — OST Tree (project context required)
- `/opportunity/:id` — Opportunity Detail
- `/ai-evaluation/:opportunityId` — AI Evaluation
- `/business-context` — Business Context
- `/settings` — Settings (empty for now)
- `/help` — Help (empty for now)

## Section 1: Projects

Show a grid of project cards. Features:
- Grid: 1 col mobile, 2 col sm, 3 col lg
- Empty state with GitBranch icon and "Crear proyecto" CTA
- Inline project creation (card with name/description fields)
- Project card: name, description, role badge, opportunity count, stacked member avatars (max 4), relative timestamp
- Role badge colors: admin=red, usuario=slate, viewer=slate-muted
- Left border color matches user's role
- Click card → navigate to OST Tree
- Click member avatars → open MembersDrawer

MembersDrawer (right-side panel):
- Admin: see member list + role dropdowns + delete + invite form
- Non-admin: read-only member list

## Section 2: OST Tree

Tree view with two modes:
- **List mode** (default): indented nodes with expand/collapse, counters (evidence/hypotheses/experiments), action menu per node
- **Visual tree mode**: connected card nodes with hierarchy lines

Features:
- Toolbar: project name, view mode toggle, "Nueva" button
- Discarded opportunities: strikethrough + opacity-50
- Click node → slide-in OpportunityPanel (right side, full-width mobile, 360px desktop)
- OpportunityPanel: status badge, inline edit (title/description), summary stats, hypotheses list, recent evidence (up to 3), "Ver detalle completo" CTA
- Action menu (on hover): add child, change status, archive
- Bottom bar: rotating "Celebración & Aprendizaje" text

## Section 3: Opportunity Detail

Full workspace for one opportunity:
- Sticky header: breadcrumb (project/opportunity), "Evaluar con IA" button
- Collapsible sections using CSS grid-rows animation
- **Oportunidad** (collapsed by default): editable title, description, outcome
- **Top Experimentos**: always visible, 3 experiment cards ranked by score (impact/effort)
- **Hipótesis** (open by default): lifecycle (to do → en curso → terminada), result capture on complete
- **Evidencia** (closed by default): add/delete, type selector (cita/hecho/observacion), source field only for cita

Critical domain rules:
- Hypothesis has only `description` (no title)
- Evidence `source` is required for type `cita`
- Experiment `successCriterion` is mandatory
- Effort/impact: `'bajo' | 'medio' | 'alto'` (NOT numeric)
- Priority score = SCORE[impact] / SCORE[effort] where SCORE = {bajo:1, medio:2, alto:3}

## Section 4: AI Evaluation

Two-column layout (stacked on mobile):
- **Left column (42%)**: Latest Claude evaluation with 4 collapsible sections (Fortalezas/Brechas/Recomendaciones/Experimentos sugeridos)
- **Right column**: Chat panel with conversation history

Features:
- "Nueva evaluación" button → assembles prompt with all opportunity data + business context → calls Claude API
- Streaming or batch response from claude-sonnet-4-6
- Evaluation stored as immutable record (append-only audit trail)
- Chat messages: user right-aligned, Claude left-aligned, typing indicator (3 bouncing dots)
- "Aplicar sugerencia al OST" button on assistant messages with suggestions
- Unread suggestion pulse indicator in left panel

## Section 5: Business Context

3-field editor per project:
- **Norte estratégico** (Target icon, red accent)
- **Segmento objetivo** (Users icon, blue accent)
- **Restricciones clave** (ShieldAlert icon, amber accent)

Features:
- Inline edit: click field card → textarea; save with Cmd/Ctrl+Enter or button
- Completion indicator: 3 progress bars (0-3/3) with color states
- Info banner explaining AI evaluation integration
- Context is per-project, not global

## Data Model Summary

See `data-shapes/overview.ts` for complete TypeScript interfaces.

Key types:
```typescript
type ProjectRole = 'admin' | 'usuario' | 'viewer'
type EvidenceType = 'cita' | 'hecho' | 'observacion'
type HypothesisStatus = 'to do' | 'en curso' | 'terminada'
type ExperimentStatus = 'to do' | 'en curso' | 'terminada'
type EffortImpact = 'bajo' | 'medio' | 'alto'  // NOT numeric
type ExperimentType = 'entrevista' | 'prototipo' | 'smoke_test' | 'prueba_usabilidad' | 'otro'
```

## Pre-built Components

The `sections/` and `shell/` directories contain ready-to-use React components. Wire them up with:
1. Real data from Supabase queries
2. Real callbacks that mutate Supabase tables
3. Navigation callbacks using your routing library

Start with the shell and projects section, then work through sections 2-5 in order.
