# Milestone 6: Business Context

## Goal

Implement the per-project business context editor: three strategic fields (north star, target segment, key constraints) that feed Claude AI evaluations.

**Prerequisite**: Milestones 1–5 complete.

---

## Step 1: Copy components

Copy from `sections/business-context/components/` into `src/sections/business-context/components/`:
- `BusinessContext.tsx`
- `index.ts`

---

## Step 2: Database schema

```sql
-- One row per project (upsert pattern)
create table if not exists business_context (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  north_star text default '',
  north_star_updated_at timestamptz,
  target_segment text default '',
  target_segment_updated_at timestamptz,
  key_constraints text default '',
  key_constraints_updated_at timestamptz,
  created_at timestamptz default now(),
  unique(project_id)
);
```

### RLS Policies

```sql
alter table business_context enable row level security;

-- Members can view
create policy "Members can view business context" on business_context
  for select using (
    exists (
      select 1 from project_members
      where project_id = business_context.project_id and user_id = auth.uid()
    )
  );

-- Admins and usuarios can modify
create policy "Members can manage business context" on business_context
  for all using (
    exists (
      select 1 from project_members
      where project_id = business_context.project_id
        and user_id = auth.uid()
        and role in ('admin', 'usuario')
    )
  );
```

---

## Step 3: Field mapping

The component uses camelCase keys; the DB uses snake_case. Map between them:

| Component prop key | DB column | Updated-at column |
|---|---|---|
| `northStar` | `north_star` | `north_star_updated_at` |
| `targetSegment` | `target_segment` | `target_segment_updated_at` |
| `keyConstraints` | `key_constraints` | `key_constraints_updated_at` |

---

## Step 4: Data hook

`src/hooks/use-business-context.ts`:

```typescript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { BusinessContext } from '../sections/business-context/components'

type FieldKey = keyof BusinessContext

const DB_FIELD_MAP: Record<FieldKey, { value: string; updatedAt: string }> = {
  northStar: { value: 'north_star', updatedAt: 'north_star_updated_at' },
  targetSegment: { value: 'target_segment', updatedAt: 'target_segment_updated_at' },
  keyConstraints: { value: 'key_constraints', updatedAt: 'key_constraints_updated_at' },
}

export function useBusinessContext(projectId: string) {
  const [context, setContext] = useState<BusinessContext>({
    northStar: { value: '', updatedAt: null },
    targetSegment: { value: '', updatedAt: null },
    keyConstraints: { value: '', updatedAt: null },
  })
  const [isSaving, setIsSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  async function fetchContext() {
    if (!projectId) return
    const { data } = await supabase
      .from('business_context')
      .select('*')
      .eq('project_id', projectId)
      .maybeSingle()

    if (data) {
      setContext({
        northStar: { value: data.north_star ?? '', updatedAt: data.north_star_updated_at },
        targetSegment: { value: data.target_segment ?? '', updatedAt: data.target_segment_updated_at },
        keyConstraints: { value: data.key_constraints ?? '', updatedAt: data.key_constraints_updated_at },
      })
    }
    setLoading(false)
  }

  useEffect(() => { fetchContext() }, [projectId])

  async function saveField(field: FieldKey, value: string) {
    setIsSaving(true)
    try {
      const dbField = DB_FIELD_MAP[field]
      const now = new Date().toISOString()

      // Upsert: create row if it doesn't exist, update field if it does
      await supabase
        .from('business_context')
        .upsert(
          {
            project_id: projectId,
            [dbField.value]: value,
            [dbField.updatedAt]: now,
          },
          { onConflict: 'project_id', ignoreDuplicates: false }
        )

      // Optimistic update
      setContext(prev => ({
        ...prev,
        [field]: { value, updatedAt: now },
      }))
    } finally {
      setIsSaving(false)
    }
  }

  return { context, isSaving, loading, saveField, refetch: fetchContext }
}
```

---

## Step 5: Page

`src/pages/BusinessContextPage.tsx`:

```typescript
import { useProject } from '../contexts/ProjectContext'
import { useBusinessContext } from '../hooks/use-business-context'
import { ShellWrapper } from '../components/ShellWrapper'
import { BusinessContext } from '../sections/business-context/components'

export function BusinessContextPage() {
  const { currentProject } = useProject()
  const { context, isSaving, loading, saveField } = useBusinessContext(currentProject?.id ?? '')

  if (!currentProject) {
    return (
      <ShellWrapper>
        <div className="p-8 text-slate-400 text-sm">
          Selecciona un proyecto para gestionar su contexto de negocio.
        </div>
      </ShellWrapper>
    )
  }

  if (loading) {
    return <ShellWrapper><div className="p-8 text-slate-400 text-sm">Cargando...</div></ShellWrapper>
  }

  return (
    <ShellWrapper>
      <BusinessContext
        project={{ id: currentProject.id, name: currentProject.name }}
        context={context}
        isSaving={isSaving}
        onSaveField={saveField}
      />
    </ShellWrapper>
  )
}
```

---

## Step 6: Wire context into AI Evaluation

In `use-ai-evaluation.ts`, the evaluation prompt is assembled using business context. Make sure `useBusinessContext` is called in `AIEvaluationPage` with the current project's ID. See Milestone 5 for the complete integration.

The three context fields map to the evaluation prompt as:
- `northStar` → strategic alignment check
- `targetSegment` → user fit validation
- `keyConstraints` → feasibility constraints

---

## Important: context is per-project

Business context belongs to a project, not the user. When the user switches projects (via Projects page or nav), the context page should reflect the new project's context.

If your app uses a global `ProjectContext`, switching projects in `ProjectsPage` should call `setCurrentProject(newProject)` before navigating. The `BusinessContextPage` then reads from that context.

---

## Acceptance criteria

Use `sections/business-context/tests.md` as the full checklist. Key items:

- [ ] Header shows project name + "Contexto de negocio"
- [ ] Completion indicator: 3 progress bars update as fields are filled
- [ ] 0 filled: all bars slate, "Sin contexto" label
- [ ] 1–2 filled: amber bars, "Contexto parcial" label
- [ ] 3 filled: emerald bars, "Contexto completo" label
- [ ] Empty field shows dashed border placeholder with example text
- [ ] Filled field shows content + "Actualizado DD MMM YYYY · Editar"
- [ ] Clicking field enters edit mode (red border, autoFocus textarea)
- [ ] Cmd/Ctrl+Enter saves; Escape cancels
- [ ] "Guardar" button disabled while saving
- [ ] "Cancelar" reverts to previous value
- [ ] Saving a field updates the timestamp
- [ ] Context persists across page refreshes
- [ ] Switching projects loads that project's context (not shared globally)
- [ ] Context appears in AI evaluation prompts (verify in prompt snapshot)
