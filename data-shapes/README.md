# OST App — Data Shapes

This folder contains the TypeScript interfaces that define the UI data contracts — the shape of data that components expect to receive via props.

## Domain Entities

### Project
Container for an OST tree. Has members with roles.

### Opportunity
A node in the OST tree. Represents a user problem or need. Can have children (forming a hierarchy), be archived, or be discarded.

### OpportunityEvidence
Concrete evidence justifying an opportunity. Three types:
- `cita` — direct user quote (requires `source` field)
- `hecho` — observable fact
- `observacion` — behavioral observation

### Hypothesis
A falsifiable assumption about how to solve an opportunity. Has an explicit lifecycle: `to do → en curso → terminada`. Records a `result` when completed. Has only a `description` field — no separate title.

### Experiment
A test designed to validate or invalidate a hypothesis. Requires:
- `type`: `entrevista | prototipo | smoke_test | prueba_usabilidad | otro`
- `successCriterion` (mandatory, defined before executing)
- `effort`: `bajo | medio | alto`
- `impact`: `bajo | medio | alto`
- `result`: recorded when status becomes `terminada`

### AIEvaluation
Immutable record of a Claude Sonnet evaluation of an opportunity. Append-only audit trail. Contains structured sections (Fortalezas, Brechas, Recomendaciones, Experimentos sugeridos).

### BusinessContext
Strategic context text (north star, target segment, key constraints) per project. Automatically included in every AI evaluation for the project.

## Relationships

```
Project
  └── ProjectMember (has role: admin | usuario | viewer)

Opportunity
  ├── parentId → Opportunity (forms hierarchy)
  ├── OpportunityEvidence[]
  ├── Hypothesis[]
  │     └── Experiment[]
  └── AIEvaluation[]

BusinessContext → Project (one per project)
```

## File
- `overview.ts` — All TypeScript interfaces for all sections in one file
