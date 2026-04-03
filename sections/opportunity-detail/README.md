# Section 3 — Opportunity Detail

## Overview

Full detail workspace for a single opportunity. This is where the team manages all evidence, hypotheses, and experiments linked to an OST tree node. Includes inline editing, lifecycle management, and the top-3 experiment prioritization view.

## User Flows

1. **Arrive from OST Tree** — via "Ver detalle completo" in the side panel
2. **Edit opportunity** — Click "Editar" in collapsed header section; edit title, description, outcome inline
3. **Add evidence** — Toggle form in Evidence section; select type (cita/hecho/observacion); source field appears only for cita
4. **Delete evidence** — Trash icon visible on hover
5. **Add hypothesis** — Click "Añadir" in Hypotheses section; textarea with template placeholder
6. **Change hypothesis status** — Click status badge → dropdown (to do / en curso / terminada); marking terminada opens result capture textarea
7. **Delete hypothesis** — Trash icon always visible
8. **Add experiment** — "Añadir experimento" inside expanded hypothesis; form with type, description, success criterion (mandatory), effort and impact (bajo/medio/alto)
9. **Change experiment status** — Click status badge to advance; reaching terminada opens result capture
10. **View top experiments** — Always visible Top Experimentos section with rank 1-2-3 cards
11. **Evaluate with AI** — Sticky "Evaluar con IA" button in header → `onNavigateToAIEvaluation`
12. **Back to OST Tree** — Breadcrumb arrow → `onNavigateBack`

## Components

- `OpportunityDetail` — Full detail view (single component, all sub-components defined inline)

## Key Domain Rules

- `Hypothesis.description` is the only field — no separate title
- `Evidence.source` is required when `type === 'cita'`
- `Experiment.successCriterion` is mandatory before saving
- `effort` and `impact` are `'bajo' | 'medio' | 'alto'` — NOT numeric
- Priority score = SCORE[impact] / SCORE[effort] where SCORE = { bajo:1, medio:2, alto:3 }
- Top experiments are calculated/sorted by priorityScore descending, top 3 shown

## Layout

- Sticky top bar: breadcrumb + "Evaluar con IA" button
- Max width `max-w-3xl` centered
- Collapsible sections (CSS grid rows animation)
- Order: Oportunidad → Top Experimentos → Hipótesis → Evidencia
