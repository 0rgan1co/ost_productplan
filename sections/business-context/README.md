# Section 5 — Business Context

## Overview

Strategic context editor for the active project. The team fills in three fields that Claude uses as context in every AI evaluation. The data is per-project, not global.

## User Flows

1. **Access** — From main navigation; shows active project's context
2. **View** — Three cards, each showing field value or empty state placeholder
3. **Edit field** — Click anywhere on the card body to enter edit mode (inline)
4. **Save** — Click "Guardar" button or press Cmd/Ctrl+Enter
5. **Cancel** — Click "Cancelar" or press Escape; reverts to original value
6. **Track completion** — Header badge shows X/3 fields completed (with progress bars)

## Three Context Fields

| Key | Label | Icon | Accent |
|-----|-------|------|--------|
| `northStar` | Norte estratégico | Target | red |
| `targetSegment` | Segmento objetivo | Users | blue |
| `keyConstraints` | Restricciones clave | ShieldAlert | amber |

## Components

- `BusinessContext` — Main component with all field cards inline

## Key UI Details

- Completion badge: 3 progress bars + "X/3" count in header
  - 0/3: slate (Sin contexto)
  - 1-2/3: amber (Contexto parcial)
  - 3/3: emerald (Contexto completo)
- Each card: border turns red when in edit mode
- Filled field shows checkmark (CheckCircle2, emerald) next to label
- Empty field shows dashed border placeholder with "Clic para agregar contexto →"
- Info banner at top explains that context is used in AI evaluations
- `updatedAt` timestamp shown below each filled field
- Saving state: "Guardar" button disabled when `isSaving === true`
