# Milestone 4: Opportunity Detail

## Goal

Implement the full opportunity workspace: evidence, hypotheses, experiments, and the Top 3 experiments ranked by priority score.

**Prerequisite**: Milestones 1–3 complete.

---

## Step 1: Copy components

Copy from `sections/opportunity-detail/components/` into `src/sections/opportunity-detail/components/`:
- `OpportunityDetail.tsx`
- `index.ts`

---

## Step 2: Database schema

```sql
-- Evidence
create table if not exists evidence (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  type text not null check (type in ('cita', 'hecho', 'observacion')),
  content text not null,
  source text,  -- required when type = 'cita', null otherwise
  created_at timestamptz default now()
);

-- Hypotheses (note: no title, only description)
create table if not exists hypotheses (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  description text not null,  -- no title field
  status text not null check (status in ('to do', 'en curso', 'terminada')) default 'to do',
  result text,  -- only captured when status changes to 'terminada'
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Experiments (belong to a hypothesis)
create table if not exists experiments (
  id uuid primary key default gen_random_uuid(),
  hypothesis_id uuid not null references hypotheses(id) on delete cascade,
  type text not null check (type in ('entrevista', 'prototipo', 'smoke_test', 'prueba_usabilidad', 'otro')),
  description text default '',
  success_criterion text not null,  -- mandatory, cannot be empty
  effort text not null check (effort in ('bajo', 'medio', 'alto')),
  impact text not null check (impact in ('bajo', 'medio', 'alto')),
  status text not null check (status in ('to do', 'en curso', 'terminada')) default 'to do',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### RLS Policies

```sql
alter table evidence enable row level security;
alter table hypotheses enable row level security;
alter table experiments enable row level security;

-- Evidence
create policy "Members can view evidence" on evidence
  for select using (
    exists (
      select 1 from opportunities o
      join project_members pm on pm.project_id = o.project_id
      where o.id = evidence.opportunity_id and pm.user_id = auth.uid()
    )
  );

create policy "Members can manage evidence" on evidence
  for all using (
    exists (
      select 1 from opportunities o
      join project_members pm on pm.project_id = o.project_id
      where o.id = evidence.opportunity_id
        and pm.user_id = auth.uid()
        and pm.role in ('admin', 'usuario')
    )
  );

-- Hypotheses (same pattern)
create policy "Members can view hypotheses" on hypotheses
  for select using (
    exists (
      select 1 from opportunities o
      join project_members pm on pm.project_id = o.project_id
      where o.id = hypotheses.opportunity_id and pm.user_id = auth.uid()
    )
  );

create policy "Members can manage hypotheses" on hypotheses
  for all using (
    exists (
      select 1 from opportunities o
      join project_members pm on pm.project_id = o.project_id
      where o.id = hypotheses.opportunity_id
        and pm.user_id = auth.uid()
        and pm.role in ('admin', 'usuario')
    )
  );

-- Experiments
create policy "Members can view experiments" on experiments
  for select using (
    exists (
      select 1 from hypotheses h
      join opportunities o on o.id = h.opportunity_id
      join project_members pm on pm.project_id = o.project_id
      where h.id = experiments.hypothesis_id and pm.user_id = auth.uid()
    )
  );

create policy "Members can manage experiments" on experiments
  for all using (
    exists (
      select 1 from hypotheses h
      join opportunities o on o.id = h.opportunity_id
      join project_members pm on pm.project_id = o.project_id
      where h.id = experiments.hypothesis_id
        and pm.user_id = auth.uid()
        and pm.role in ('admin', 'usuario')
    )
  );
```

---

## Step 3: Priority score

```typescript
// src/lib/priority.ts

type EffortImpact = 'bajo' | 'medio' | 'alto'

const SCORE: Record<EffortImpact, number> = { bajo: 1, medio: 2, alto: 3 }

export function priorityScore(impact: EffortImpact, effort: EffortImpact): number {
  return SCORE[impact] / SCORE[effort]
}

export function sortByPriority<T extends { impact: EffortImpact; effort: EffortImpact }>(
  experiments: T[]
): T[] {
  return [...experiments].sort((a, b) =>
    priorityScore(b.impact, b.effort) - priorityScore(a.impact, a.effort)
  )
}
```

---

## Step 4: Data hook

`src/hooks/use-opportunity-detail.ts`:

```typescript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { sortByPriority } from '../lib/priority'
import type {
  Opportunity, Evidence, Hypothesis, Experiment
} from '../sections/opportunity-detail/components'

export function useOpportunityDetail(opportunityId: string) {
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null)
  const [evidence, setEvidence] = useState<Evidence[]>([])
  const [hypotheses, setHypotheses] = useState<Hypothesis[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchAll() {
    const [oppRes, evRes, hypRes] = await Promise.all([
      supabase.from('opportunities').select('*').eq('id', opportunityId).single(),
      supabase.from('evidence').select('*').eq('opportunity_id', opportunityId).order('created_at', { ascending: false }),
      supabase.from('hypotheses').select('*, experiments(*)').eq('opportunity_id', opportunityId).order('created_at', { ascending: true }),
    ])

    if (oppRes.data) setOpportunity(oppRes.data)
    if (evRes.data) setEvidence(evRes.data)
    if (hypRes.data) {
      const withSortedExps = hypRes.data.map(h => ({
        ...h,
        experiments: sortByPriority(h.experiments ?? []),
      }))
      setHypotheses(withSortedExps)
    }
    setLoading(false)
  }

  useEffect(() => { if (opportunityId) fetchAll() }, [opportunityId])

  // ── Opportunity ──────────────────────────────────────────────────────────────

  async function updateOpportunity(patch: Partial<{ title: string; description: string; outcome: string }>) {
    await supabase.from('opportunities').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', opportunityId)
    await fetchAll()
  }

  // ── Evidence ─────────────────────────────────────────────────────────────────

  async function addEvidence(type: string, content: string, source?: string) {
    // Enforce: source required for cita
    if (type === 'cita' && !source?.trim()) {
      throw new Error('La fuente es obligatoria para una cita')
    }
    await supabase.from('evidence').insert({
      opportunity_id: opportunityId,
      type,
      content,
      source: type === 'cita' ? source : null,
    })
    await fetchAll()
  }

  async function deleteEvidence(id: string) {
    await supabase.from('evidence').delete().eq('id', id)
    await fetchAll()
  }

  // ── Hypotheses ───────────────────────────────────────────────────────────────

  async function addHypothesis(description: string) {
    // Note: hypotheses have no title, only description
    await supabase.from('hypotheses').insert({
      opportunity_id: opportunityId,
      description,
    })
    await fetchAll()
  }

  async function updateHypothesis(id: string, patch: Partial<{ description: string; status: string; result: string }>) {
    await supabase.from('hypotheses').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
    await fetchAll()
  }

  async function deleteHypothesis(id: string) {
    await supabase.from('hypotheses').delete().eq('id', id)
    await fetchAll()
  }

  // ── Experiments ──────────────────────────────────────────────────────────────

  async function addExperiment(hypothesisId: string, data: {
    type: string
    description: string
    successCriterion: string
    effort: string
    impact: string
  }) {
    if (!data.successCriterion.trim()) {
      throw new Error('El criterio de éxito es obligatorio')
    }
    await supabase.from('experiments').insert({
      hypothesis_id: hypothesisId,
      type: data.type,
      description: data.description,
      success_criterion: data.successCriterion,
      effort: data.effort,
      impact: data.impact,
    })
    await fetchAll()
  }

  async function updateExperiment(id: string, patch: Partial<{
    type: string; description: string; successCriterion: string;
    effort: string; impact: string; status: string
  }>) {
    const dbPatch: Record<string, unknown> = { ...patch, updated_at: new Date().toISOString() }
    if ('successCriterion' in patch) {
      dbPatch.success_criterion = patch.successCriterion
      delete dbPatch.successCriterion
    }
    await supabase.from('experiments').update(dbPatch).eq('id', id)
    await fetchAll()
  }

  async function deleteExperiment(id: string) {
    await supabase.from('experiments').delete().eq('id', id)
    await fetchAll()
  }

  // ── Top experiments (across all hypotheses) ───────────────────────────────────

  const allExperiments = hypotheses.flatMap(h => h.experiments ?? [])
  const topExperiments = sortByPriority(allExperiments).slice(0, 3)

  return {
    opportunity,
    evidence,
    hypotheses,
    topExperiments,
    loading,
    updateOpportunity,
    addEvidence,
    deleteEvidence,
    addHypothesis,
    updateHypothesis,
    deleteHypothesis,
    addExperiment,
    updateExperiment,
    deleteExperiment,
    refetch: fetchAll,
  }
}
```

---

## Step 5: Page

`src/pages/OpportunityDetailPage.tsx`:

```typescript
import { useParams, useNavigate } from 'react-router-dom'
import { useOpportunityDetail } from '../hooks/use-opportunity-detail'
import { ShellWrapper } from '../components/ShellWrapper'
import { OpportunityDetail } from '../sections/opportunity-detail/components'
import { useProject } from '../contexts/ProjectContext'

export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentProject } = useProject()

  const {
    opportunity, evidence, hypotheses, topExperiments, loading,
    updateOpportunity,
    addEvidence, deleteEvidence,
    addHypothesis, updateHypothesis, deleteHypothesis,
    addExperiment, updateExperiment, deleteExperiment,
  } = useOpportunityDetail(id!)

  if (loading || !opportunity) {
    return <ShellWrapper><div className="p-8 text-slate-400 text-sm">Cargando...</div></ShellWrapper>
  }

  return (
    <ShellWrapper>
      <OpportunityDetail
        project={currentProject ?? { id: '', name: '' }}
        opportunity={opportunity}
        evidence={evidence}
        hypotheses={hypotheses}
        topExperiments={topExperiments}
        onUpdateOpportunity={updateOpportunity}
        onAddEvidence={addEvidence}
        onDeleteEvidence={deleteEvidence}
        onAddHypothesis={addHypothesis}
        onUpdateHypothesis={updateHypothesis}
        onDeleteHypothesis={deleteHypothesis}
        onAddExperiment={addExperiment}
        onUpdateExperiment={updateExperiment}
        onDeleteExperiment={deleteExperiment}
        onEvaluateWithAI={() => navigate(`/ai-evaluation/${id}`)}
      />
    </ShellWrapper>
  )
}
```

---

## Domain rules — enforced at hook level

| Rule | Enforcement |
|------|-------------|
| Hypothesis has only `description`, no `title` | DB schema has no title column; hook API only accepts `description` |
| Evidence `source` required for `cita` | Throw error in `addEvidence` before DB call |
| Experiment `successCriterion` mandatory | Throw error in `addExperiment` if empty |
| `EffortImpact` = `'bajo' \| 'medio' \| 'alto'` | DB check constraint; TypeScript type |
| Priority score = SCORE[impact] / SCORE[effort] | `priorityScore()` utility |

---

## Acceptance criteria

Use `sections/opportunity-detail/tests.md` as the full checklist. Key items:

- [ ] Sticky header with breadcrumb and "Evaluar con IA" button
- [ ] Collapsible sections animate with CSS grid-rows
- [ ] "Oportunidad" section collapsed by default, inline edit works
- [ ] "Top Experimentos" always visible, 3 cards ranked by score
- [ ] "Hipótesis" open by default, lifecycle states work
- [ ] Completing hypothesis prompts result capture
- [ ] "Evidencia" closed by default, type selector changes form fields
- [ ] Source field only shown for `cita` type
- [ ] Cannot save experiment without `successCriterion`
- [ ] Effort/impact use `'bajo'/'medio'/'alto'` labels, not numbers
