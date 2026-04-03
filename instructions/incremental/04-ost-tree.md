# Milestone 3: OST Tree

## Goal

Implement the Opportunity Solution Tree view: a hierarchical tree of opportunities with list and visual modes, inline panels, and status management.

**Prerequisite**: Milestones 1–2 complete.

---

## Step 1: Copy components

Copy from `sections/ost-tree/components/` into `src/sections/ost-tree/components/`:
- `OSTTree.tsx`
- `OpportunityPanel.tsx`
- `index.ts`

---

## Step 2: Database schema

```sql
create table if not exists opportunities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  parent_id uuid references opportunities(id) on delete cascade,
  title text not null,
  description text default '',
  outcome text default '',
  status text not null check (status in ('active', 'discarded', 'archived')) default 'active',
  position integer default 0,  -- for ordering siblings
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### RLS Policies

```sql
alter table opportunities enable row level security;

-- Members of the project can view opportunities
create policy "Members can view opportunities" on opportunities
  for select using (
    exists (
      select 1 from project_members
      where project_id = opportunities.project_id and user_id = auth.uid()
    )
  );

-- Non-viewers can create/update
create policy "Members can create opportunities" on opportunities
  for insert with check (
    exists (
      select 1 from project_members
      where project_id = opportunities.project_id
        and user_id = auth.uid()
        and role in ('admin', 'usuario')
    )
  );

create policy "Members can update opportunities" on opportunities
  for update using (
    exists (
      select 1 from project_members
      where project_id = opportunities.project_id
        and user_id = auth.uid()
        and role in ('admin', 'usuario')
    )
  );

create policy "Admins can delete opportunities" on opportunities
  for delete using (
    exists (
      select 1 from project_members
      where project_id = opportunities.project_id
        and user_id = auth.uid()
        and role = 'admin'
    )
  );
```

---

## Step 3: Tree builder utility

`src/lib/tree-utils.ts`:

```typescript
import type { OSTNode } from '../sections/ost-tree/components'

export function buildTree(flatOpportunities: any[]): OSTNode[] {
  const map = new Map<string, OSTNode>()
  const roots: OSTNode[] = []

  // First pass: create nodes
  for (const opp of flatOpportunities) {
    map.set(opp.id, {
      id: opp.id,
      title: opp.title,
      description: opp.description ?? '',
      outcome: opp.outcome ?? '',
      status: opp.status,
      parentId: opp.parent_id ?? null,
      children: [],
      evidenceCount: opp.evidence_count ?? 0,
      hypothesisCount: opp.hypothesis_count ?? 0,
      experimentCount: opp.experiment_count ?? 0,
    })
  }

  // Second pass: build hierarchy
  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node)
    } else {
      roots.push(node)
    }
  }

  return roots
}
```

---

## Step 4: Data hook

`src/hooks/use-ost-tree.ts`:

```typescript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { buildTree } from '../lib/tree-utils'
import type { OSTNode } from '../sections/ost-tree/components'

export function useOSTTree(projectId: string) {
  const [nodes, setNodes] = useState<OSTNode[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchTree() {
    // Fetch opportunities with evidence/hypothesis/experiment counts
    const { data } = await supabase
      .from('opportunities')
      .select(`
        *,
        evidence(count),
        hypotheses(
          count,
          experiments(count)
        )
      `)
      .eq('project_id', projectId)
      .order('position', { ascending: true })

    if (data) {
      // Flatten counts from nested Supabase aggregates
      const withCounts = data.map(opp => ({
        ...opp,
        evidence_count: opp.evidence?.[0]?.count ?? 0,
        hypothesis_count: opp.hypotheses?.length ?? 0,
        experiment_count: opp.hypotheses?.reduce((sum: number, h: any) =>
          sum + (h.experiments?.[0]?.count ?? 0), 0) ?? 0,
      }))
      setNodes(buildTree(withCounts))
    }
    setLoading(false)
  }

  useEffect(() => {
    if (projectId) fetchTree()
  }, [projectId])

  // Realtime subscription
  useEffect(() => {
    if (!projectId) return
    const channel = supabase
      .channel(`ost-tree-${projectId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'opportunities',
        filter: `project_id=eq.${projectId}`,
      }, fetchTree)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [projectId])

  async function createOpportunity(
    title: string,
    parentId: string | null = null
  ) {
    await supabase.from('opportunities').insert({
      project_id: projectId,
      parent_id: parentId,
      title,
    })
    await fetchTree()
  }

  async function updateOpportunity(
    id: string,
    patch: Partial<{ title: string; description: string; status: string; outcome: string }>
  ) {
    await supabase.from('opportunities').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
    await fetchTree()
  }

  async function deleteOpportunity(id: string) {
    // Cascades children via DB FK
    await supabase.from('opportunities').delete().eq('id', id)
    await fetchTree()
  }

  return { nodes, loading, createOpportunity, updateOpportunity, deleteOpportunity, refetch: fetchTree }
}
```

---

## Step 5: Page

`src/pages/OSTTreePage.tsx`:

```typescript
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useProject } from '../contexts/ProjectContext'
import { useOSTTree } from '../hooks/use-ost-tree'
import { ShellWrapper } from '../components/ShellWrapper'
import { OSTTree } from '../sections/ost-tree/components'

export function OSTTreePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { currentProject } = useProject()

  // Fallback to query param if context not set
  const projectId = currentProject?.id ?? searchParams.get('projectId') ?? ''

  const { nodes, loading, createOpportunity, updateOpportunity } = useOSTTree(projectId)

  if (!projectId) {
    return <ShellWrapper><div className="p-8 text-slate-400 text-sm">Selecciona un proyecto primero.</div></ShellWrapper>
  }

  return (
    <ShellWrapper>
      <OSTTree
        project={{ id: projectId, name: currentProject?.name ?? '' }}
        nodes={nodes}
        onCreateOpportunity={createOpportunity}
        onUpdateOpportunity={updateOpportunity}
        onSelectOpportunity={(id) => navigate(`/opportunity/${id}`)}
        onEvaluateOpportunity={(id) => navigate(`/ai-evaluation/${id}`)}
      />
    </ShellWrapper>
  )
}
```

---

## Acceptance criteria

Use `sections/ost-tree/tests.md` as the full checklist. Key items:

- [ ] Tree renders hierarchically with correct indentation in list mode
- [ ] Visual tree mode shows connected card nodes
- [ ] Mode toggle switches between list and visual
- [ ] Discarded opportunities show strikethrough + opacity-50
- [ ] Click node opens OpportunityPanel (slide in from right, 360px desktop, full-width mobile)
- [ ] OpportunityPanel shows status badge, inline edit, stats, hypotheses, recent evidence
- [ ] "Nueva" button opens creation flow at root level
- [ ] Hover on node shows action menu (add child, change status, archive)
- [ ] "Celebración & Aprendizaje" text rotates in bottom bar
- [ ] Realtime: opening two browser tabs shows live updates
