# OST App — Product Overview

## Description

OST App es una herramienta de product discovery basada en el framework Opportunity Solution Tree de Teresa Torres. Permite a equipos de producto gestionar oportunidades, evidencia, hipótesis y experimentos en un árbol visual continuo, con evaluación por IA para priorizar y validar decisiones. Soporta múltiples proyectos con roles diferenciados y conversación continua con Claude para refinar el análisis.

## Problems Solved

### Problem 1: Desconexión entre discovery e insights de usuario
Los equipos pierden contexto entre entrevistas y decisiones. OST App centraliza toda la evidencia (citas, hechos, observaciones) vinculada directamente a cada oportunidad, manteniendo el "por qué" siempre visible.

### Problem 2: Hipótesis sin estructura ni seguimiento
Las suposiciones quedan en documentos dispersos. OST App formaliza cada hipótesis con estado (`to do → en curso → terminada`) y obliga a documentar el resultado al completar.

### Problem 3: Experimentos sin criterio de éxito definido
Los equipos lanzan experimentos sin establecer validación. OST App requiere un `success_criterion` obligatorio por experimento y compara el resultado contra ese criterio al terminar.

### Problem 4: Evaluación subjetiva de oportunidades
OST App integra Claude Sonnet para evaluar cada oportunidad considerando toda su evidencia, hipótesis y experimentos en el contexto del negocio, con conversación continua para refinar el análisis.

### Problem 5: Árbol OST desactualizado entre sesiones
OST App usa Supabase Realtime para reflejar cambios en tiempo real en todas las sesiones activas.

### Problem 6: Sin visibilidad sobre qué experimentos ejecutar primero
OST App calcula una puntuación de prioridad por experimento (impacto / esfuerzo) y muestra automáticamente los top-3 candidatos a ejecutar.

### Problem 7: Sin control de acceso en entornos de equipo
Roles (`admin`, `usuario`, `viewer`) por proyecto con políticas RLS en Supabase.

## Authentication

- **Único método de acceso**: Google OAuth via Supabase Auth
- Sin registro por email/contraseña — solo "Continuar con Google"

## Key Features

- Árbol visual de oportunidades basado en el modelo OST de Teresa Torres
- Multi-proyecto con roles `admin`, `usuario` y `viewer` — control de acceso por proyecto
- Gestión de evidencia con 3 tipos: cita (con fuente obligatoria), hecho y observación
- Hipótesis con ciclo de vida completo (to do → en curso → terminada + resultado)
- Experimentos con tipo, criterio de éxito obligatorio, esfuerzo, impacto y resultado
- Vista de priorización top-3: experimentos con mayor cociente impacto/esfuerzo
- Evaluación IA por oportunidad usando Claude Sonnet con prompt enriquecido
- Conversación continua con Claude post-evaluación para refinar el análisis
- Botón "Aplicar sugerencia al OST" para trasladar cambios propuestos a la oportunidad
- Sincronización en tiempo real via Supabase Realtime
- Contexto de negocio configurable como input para las evaluaciones IA
- Archivado de oportunidades sin pérdida de datos

## Sections (Roadmap)

1. **Projects** — Lista de proyectos, creación, gestión de miembros con roles
2. **OST Tree** — Árbol visual de oportunidades (list + visual tree modes)
3. **Opportunity Detail** — Evidencia, hipótesis, experimentos, top-3
4. **AI Evaluation** — Evaluar con Claude + conversación + "Aplicar sugerencia"
5. **Business Context** — Contexto estratégico por proyecto para alimentar IA

## Data Model (Summary)

```
Project
  └── Oportunidad
        ├── OpportunityEvidence (cita | hecho | observación)
        ├── Hypothesis (to do → en curso → terminada)
        │     └── Experiment (type, successCriterion, effort, impact)
        └── AIEvaluation (append-only audit trail)

BusinessContext (one per Project)
```

### Key type constraints
- `HypothesisStatus`: `'to do' | 'en curso' | 'terminada'`
- `ExperimentStatus`: `'to do' | 'en curso' | 'terminada'`
- `EffortImpact`: `'bajo' | 'medio' | 'alto'` (NOT numeric)
- `EvidenceType`: `'cita' | 'hecho' | 'observacion'`
- `ProjectRole`: `'admin' | 'usuario' | 'viewer'`
- `ExperimentType`: `'entrevista' | 'prototipo' | 'smoke_test' | 'prueba_usabilidad' | 'otro'`
