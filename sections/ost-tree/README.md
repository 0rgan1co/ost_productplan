# Section 2 — OST Tree

## Overview

Main tree view for a selected project. Displays all opportunities in two modes: indented list and visual tree with connected nodes. Users can navigate the hierarchy, manage opportunities inline, and access full detail via a side panel.

## User Flows

1. **View tree** — Indented list view by default, all root opportunities and their children
2. **Toggle view mode** — Switch between list (indented) and tree (visual nodes with connectors)
3. **Expand/collapse** — Chevron toggles show/hide children
4. **Select opportunity** — Click opens right side panel with preview
5. **Side panel** — Shows title, description, counters, recent evidence, hypotheses summary, and "Ver detalle completo" CTA
6. **Inline edit in panel** — Edit title and description directly in the panel via "Editar" button
7. **Create opportunity** — "Nueva" button creates root opportunity; action menu adds child
8. **Change status** — Via action menu: toggle activa ↔ descartada
9. **Archive** — Via action menu (destructive action in red)
10. **Navigate to detail** — "Ver detalle completo" button in panel

## Components

- `OSTTree` — Main component with both view modes and side panel
- `OpportunityPanel` — Slide-in panel with opportunity preview and editing

## Dependencies

- `motion/react` (framer-motion v11+) — used for the celebration text rotation at bottom bar
- `lucide-react` — icons

## Key UI Details

- Discarded opportunities show strikethrough text and reduced opacity
- Status dot: red for activa, slate for descartada
- Bottom bar shows rotating "Celebración & Aprendizaje" messages (decorative)
- Side panel: full-width on mobile (with backdrop), `w-[360px]` fixed on desktop
- Action menu appears on node hover only (opacity-0 group-hover:opacity-100)
