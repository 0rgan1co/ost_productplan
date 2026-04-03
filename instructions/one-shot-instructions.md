# OST App — One-Shot Implementation Instructions

Complete implementation guide for building the full OST App in a single session.

---

## Overview

Build a full-stack React + TypeScript app for product discovery teams, based on Teresa Torres' Opportunity Solution Tree framework. The app has 5 main sections, a persistent shell/sidebar, Google OAuth, and Claude AI evaluations.

Estimated effort: 3–5 hours for an experienced developer.

---

## Milestone 0: Project Setup

### 0.1 Scaffold

```bash
npm create vite@latest ost-app -- --template react-ts
cd ost-app
npm install
```

### 0.2 Install dependencies

```bash
npm install tailwindcss @tailwindcss/vite
npm install lucide-react
npm install motion
npm install @supabase/supabase-js
npm install @anthropic-ai/sdk
# Routing — choose one:
npm install react-router-dom          # React Router v6
# OR: npm install @tanstack/react-router
```

### 0.3 Tailwind v4 setup

In `vite.config.ts`:
```typescript
import tailwindcss from '@tailwindcss/vite'
export default { plugins: [tailwindcss()] }
```

In `src/index.css`:
```css
@import "tailwindcss";

@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

@theme {
  --font-sans: 'Nunito Sans', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
  --color-primary: var(--color-red-500);
  --color-primary-hover: var(--color-red-600);
}

html { font-family: 'Nunito Sans', sans-serif; }
```

### 0.4 Environment variables

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_ANTHROPIC_API_KEY=your_anthropic_key   # dev only; use Edge Function in prod
```

---

## Milestone 1: Application Shell

### 1.1 Supabase client

`src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

### 1.2 Copy shell components

Copy from `shell/components/` into `src/shell/components/`:
- `AppShell.tsx`
- `MainNav.tsx`
- `UserMenu.tsx`
- `index.ts`

### 1.3 Router setup

Create `src/App.tsx` with routes:

```typescript
// Routes:
// /                   → redirect to /projects
// /projects           → ProjectsPage
// /ost-tree           → OSTTreePage
// /opportunity/:id    → OpportunityDetailPage
// /ai-evaluation/:opportunityId → AIEvaluationPage
// /business-context   → BusinessContextPage
// /settings           → SettingsPage (placeholder)
// /help               → HelpPage (placeholder)
```

### 1.4 Auth guard

Wrap all routes except login with an `AuthGuard` component:
```typescript
// Checks supabase.auth.getUser()
// If no session → redirect to /login
// If session → render children
```

### 1.5 Login page

`src/pages/LoginPage.tsx`:
- Centered card with OST App logo
- "Continuar con Google" button
- Calls `supabase.auth.signInWithOAuth({ provider: 'google' })`
- Redirect after login to `/projects`

### 1.6 Wire AppShell

```typescript
// In each authenticated page:
<AppShell
  user={{ name, avatarUrl }}
  currentPath={location.pathname}
  onNavigate={navigate}
  onLogout={() => supabase.auth.signOut()}
>
  <PageContent />
</AppShell>
```

### 1.7 Acceptance criteria

- [ ] Login page shows with Google OAuth button
- [ ] After login, redirects to /projects
- [ ] Sidebar visible on desktop, icon-only on tablet, hidden on mobile
- [ ] Mobile header with hamburger + drawer works
- [ ] UserMenu shows avatar + name + logout
- [ ] Logout clears session and redirects to /login
- [ ] Active nav item highlighted

---

## Milestone 2: Projects Section

### 2.1 Copy components

Copy from `sections/projects/components/` into `src/sections/projects/components/`.

### 2.2 Supabase schema

```sql
create table projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text check (role in ('admin','usuario','viewer')) default 'usuario',
  joined_at timestamptz default now(),
  unique(project_id, user_id)
);
```

### 2.3 Data hook

`src/hooks/use-projects.ts`:
- `fetchProjects()`: join `projects` + `project_members` for current user
- `createProject(name, description)`: insert project + insert self as admin
- `deleteProject(id)`: delete (cascades members)
- `inviteMember(projectId, email, role)`: lookup user by email, insert member
- `updateMemberRole(memberId, role)`: update role
- `removeMember(memberId)`: delete row

### 2.4 Page

`src/pages/ProjectsPage.tsx`:
```typescript
export function ProjectsPage() {
  // fetch projects
  // return (
  //   <AppShell ...>
  //     <ProjectList
  //       projects={projects}
  //       currentUserId={user.id}
  //       onCreateProject={createProject}
  //       onSelectProject={(id) => navigate(`/ost-tree?projectId=${id}`)}
  //       onOpenMembers={setActiveMembersProject}
  //     />
  //   </AppShell>
  // )
}
```

### 2.5 Acceptance criteria

Use `sections/projects/tests.md` as checklist.

---

## Milestone 3: OST Tree

### 3.1 Copy components

Copy from `sections/ost-tree/components/` into `src/sections/ost-tree/components/`.

### 3.2 Schema

```sql
create table opportunities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  parent_id uuid references opportunities(id) on delete cascade,
  title text not null,
  description text,
  status text check (status in ('active','discarded','archived')) default 'active',
  outcome text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### 3.3 Data hook

`src/hooks/use-ost-tree.ts`:
- `fetchTree(projectId)`: fetch all opportunities for project, build tree structure
- `createOpportunity(projectId, parentId?, title)`: insert
- `updateOpportunity(id, patch)`: update title/description/status
- `deleteOpportunity(id)`: delete

### 3.4 Page

`src/pages/OSTTreePage.tsx` — reads `projectId` from query params or global context.

### 3.5 Acceptance criteria

Use `sections/ost-tree/tests.md` as checklist.

---

## Milestone 4: Opportunity Detail

### 4.1 Copy components

Copy from `sections/opportunity-detail/components/` into `src/sections/opportunity-detail/components/`.

### 4.2 Schema

```sql
create table evidence (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references opportunities(id) on delete cascade,
  type text check (type in ('cita','hecho','observacion')) not null,
  content text not null,
  source text,  -- required when type = 'cita'
  created_at timestamptz default now()
);

create table hypotheses (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references opportunities(id) on delete cascade,
  description text not null,  -- no title field
  status text check (status in ('to do','en curso','terminada')) default 'to do',
  result text,  -- captured when status = 'terminada'
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table experiments (
  id uuid primary key default gen_random_uuid(),
  hypothesis_id uuid references hypotheses(id) on delete cascade,
  type text check (type in ('entrevista','prototipo','smoke_test','prueba_usabilidad','otro')) not null,
  description text,
  success_criterion text not null,  -- mandatory
  effort text check (effort in ('bajo','medio','alto')) not null,
  impact text check (impact in ('bajo','medio','alto')) not null,
  status text check (status in ('to do','en curso','terminada')) default 'to do',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

### 4.3 Priority score

```typescript
const SCORE = { bajo: 1, medio: 2, alto: 3 }
const priority = (e: Experiment) => SCORE[e.impact] / SCORE[e.effort]
// Sort experiments by priority DESC for Top Experimentos
```

### 4.4 Data hook

`src/hooks/use-opportunity-detail.ts`:
- Fetch opportunity + evidence + hypotheses + experiments in one or parallel queries
- CRUD for all 3 child entities
- Enforce `source` required for `cita` evidence
- Enforce `successCriterion` required for experiments

### 4.5 Page

`src/pages/OpportunityDetailPage.tsx` — reads `:id` from URL params.

### 4.6 Acceptance criteria

Use `sections/opportunity-detail/tests.md` as checklist.

---

## Milestone 5: AI Evaluation

### 5.1 Copy components

Copy from `sections/ai-evaluation/components/` into `src/sections/ai-evaluation/components/`.

### 5.2 Schema

```sql
create table ai_evaluations (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid references opportunities(id) on delete cascade,
  prompt_snapshot jsonb not null,  -- full context sent to Claude
  response_text text not null,
  created_at timestamptz default now()
  -- never update, append-only
);

create table ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid references ai_evaluations(id) on delete cascade,
  role text check (role in ('user','assistant')) not null,
  content text not null,
  created_at timestamptz default now()
);
```

### 5.3 Prompt assembly

```typescript
function assembleEvaluationPrompt(opportunity, evidence, hypotheses, experiments, businessContext) {
  return `
## Oportunidad
${opportunity.title}: ${opportunity.description}

## Contexto de negocio
Norte estratégico: ${businessContext.northStar}
Segmento objetivo: ${businessContext.targetSegment}
Restricciones clave: ${businessContext.keyConstraints}

## Evidencia (${evidence.length} items)
${evidence.map(e => `- [${e.type}] ${e.content}${e.source ? ` (${e.source})` : ''}`).join('\n')}

## Hipótesis (${hypotheses.length})
${hypotheses.map(h => `- [${h.status}] ${h.description}`).join('\n')}

## Experimentos (${experiments.length})
${experiments.map(e => `- [${e.type}] ${e.description} | Criterio: ${e.successCriterion} | Impacto: ${e.impact} | Esfuerzo: ${e.effort}`).join('\n')}

Evalúa esta oportunidad y proporciona:
1. Fortalezas (qué sustenta bien la oportunidad)
2. Brechas (qué falta o es débil)
3. Recomendaciones (acciones concretas)
4. Experimentos sugeridos (con tipo, criterio de éxito, impacto y esfuerzo)
`
}
```

### 5.4 Claude call

```typescript
// Option A: Direct (dev only — exposes API key)
import Anthropic from '@anthropic-ai/sdk'
const anthropic = new Anthropic({ apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY, dangerouslyAllowBrowser: true })

// Option B: Supabase Edge Function (recommended for production)
// POST /functions/v1/evaluate-opportunity
```

### 5.5 Data hook

`src/hooks/use-ai-evaluation.ts`:
- `fetchEvaluations(opportunityId)`: get all evaluations, latest first
- `createEvaluation(opportunityId, prompt)`: call Claude → insert record (append-only, never update)
- `fetchChatMessages(evaluationId)`: get messages
- `addChatMessage(evaluationId, role, content)`: insert + call Claude for assistant responses

### 5.6 Page

`src/pages/AIEvaluationPage.tsx` — reads `:opportunityId` from URL params.

### 5.7 Acceptance criteria

Use `sections/ai-evaluation/tests.md` as checklist.

---

## Milestone 6: Business Context

### 6.1 Copy components

Copy from `sections/business-context/components/` into `src/sections/business-context/components/`.

### 6.2 Schema

```sql
create table business_context (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade unique,
  north_star text default '',
  north_star_updated_at timestamptz,
  target_segment text default '',
  target_segment_updated_at timestamptz,
  key_constraints text default '',
  key_constraints_updated_at timestamptz,
  created_at timestamptz default now()
);
```

### 6.3 Data hook

`src/hooks/use-business-context.ts`:
- `fetchContext(projectId)`: get or create business context record
- `saveField(projectId, field, value)`: upsert + update `[field]_updated_at`

### 6.4 Page

`src/pages/BusinessContextPage.tsx` — reads project from context/params.

```typescript
<BusinessContext
  project={currentProject}
  context={{
    northStar: { value: ctx.northStar, updatedAt: ctx.northStarUpdatedAt },
    targetSegment: { value: ctx.targetSegment, updatedAt: ctx.targetSegmentUpdatedAt },
    keyConstraints: { value: ctx.keyConstraints, updatedAt: ctx.keyConstraintsUpdatedAt },
  }}
  isSaving={isSaving}
  onSaveField={saveField}
/>
```

### 6.5 Acceptance criteria

Use `sections/business-context/tests.md` as checklist.

---

## RLS Policies (apply to all tables)

```sql
-- Users can only see projects they are members of
create policy "Members can view projects" on projects
  for select using (
    exists (
      select 1 from project_members
      where project_id = projects.id and user_id = auth.uid()
    )
  );

-- Admins can insert/update/delete; members can read
-- (apply similar patterns for opportunities, evidence, hypotheses, experiments)

-- Business context follows project membership
create policy "Members can view context" on business_context
  for select using (
    exists (
      select 1 from project_members
      where project_id = business_context.project_id and user_id = auth.uid()
    )
  );
```

---

## Final checklist

- [ ] All 5 sections pass their `tests.md` checklists
- [ ] Dark mode looks correct throughout
- [ ] Mobile layout works for all sections
- [ ] Auth flow: login → redirect → logout → redirect
- [ ] RLS enforced (test with two different users)
- [ ] AI evaluation creates immutable records (no update path)
- [ ] Business context is per-project (switching projects changes context)
- [ ] `EffortImpact` and `HypothesisStatus` never use numeric values
- [ ] Evidence `source` only required/shown for `cita` type
- [ ] Experiment `successCriterion` cannot be saved empty
