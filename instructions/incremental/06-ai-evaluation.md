# Milestone 5: AI Evaluation

## Goal

Implement the AI evaluation page: send opportunity data + business context to Claude Sonnet, display structured analysis, and support continuous refinement via chat.

**Prerequisite**: Milestones 1–4 complete.

---

## Step 1: Copy components

Copy from `sections/ai-evaluation/components/` into `src/sections/ai-evaluation/components/`:
- `AIEvaluation.tsx`
- `index.ts`

---

## Step 2: Database schema

```sql
-- Immutable evaluation records (append-only, never update)
create table if not exists ai_evaluations (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  prompt_snapshot jsonb not null,  -- full context captured at evaluation time
  response_text text not null,     -- full Claude response
  created_at timestamptz default now()
  -- IMPORTANT: no updated_at — these are never modified
);

-- Chat messages tied to an evaluation
create table if not exists ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references ai_evaluations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);
```

### RLS Policies

```sql
alter table ai_evaluations enable row level security;
alter table ai_chat_messages enable row level security;

create policy "Members can view evaluations" on ai_evaluations
  for select using (
    exists (
      select 1 from opportunities o
      join project_members pm on pm.project_id = o.project_id
      where o.id = ai_evaluations.opportunity_id and pm.user_id = auth.uid()
    )
  );

create policy "Members can create evaluations" on ai_evaluations
  for insert with check (
    exists (
      select 1 from opportunities o
      join project_members pm on pm.project_id = o.project_id
      where o.id = ai_evaluations.opportunity_id
        and pm.user_id = auth.uid()
        and pm.role in ('admin', 'usuario')
    )
  );

-- Chat messages follow same access as evaluations
create policy "Members can view chat messages" on ai_chat_messages
  for select using (
    exists (
      select 1 from ai_evaluations ev
      join opportunities o on o.id = ev.opportunity_id
      join project_members pm on pm.project_id = o.project_id
      where ev.id = ai_chat_messages.evaluation_id and pm.user_id = auth.uid()
    )
  );

create policy "Members can add chat messages" on ai_chat_messages
  for insert with check (
    exists (
      select 1 from ai_evaluations ev
      join opportunities o on o.id = ev.opportunity_id
      join project_members pm on pm.project_id = o.project_id
      where ev.id = ai_chat_messages.evaluation_id
        and pm.user_id = auth.uid()
        and pm.role in ('admin', 'usuario')
    )
  );
```

---

## Step 3: Claude integration

### Option A: Direct (development only)

**Warning**: This exposes your Anthropic API key in the browser. Only use for local dev.

`src/lib/claude.ts`:

```typescript
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
})

export async function evaluateOpportunity(prompt: string): Promise<string> {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  })
  return message.content
    .filter(c => c.type === 'text')
    .map(c => (c as { type: 'text'; text: string }).text)
    .join('\n')
}

export async function chatWithClaude(
  evaluationContext: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  newUserMessage: string
): Promise<string> {
  const allMessages = [
    ...messages.map(m => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: newUserMessage },
  ]
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: `Eres un experto en product discovery y Opportunity Solution Trees. El siguiente es el contexto de una evaluación previa:\n\n${evaluationContext}`,
    messages: allMessages,
  })
  return message.content
    .filter(c => c.type === 'text')
    .map(c => (c as { type: 'text'; text: string }).text)
    .join('\n')
}
```

### Option B: Supabase Edge Function (production)

`supabase/functions/evaluate-opportunity/index.ts`:

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Anthropic from 'npm:@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') })

serve(async (req) => {
  const { prompt, messages, systemContext } = await req.json()

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    system: systemContext ?? undefined,
    messages: messages ?? [{ role: 'user', content: prompt }],
  })

  const text = message.content
    .filter(c => c.type === 'text')
    .map(c => c.text)
    .join('\n')

  return new Response(JSON.stringify({ text }), {
    headers: { 'Content-Type': 'application/json' }
  })
})
```

Deploy: `supabase functions deploy evaluate-opportunity`

---

## Step 4: Prompt assembly

`src/lib/evaluation-prompt.ts`:

```typescript
interface EvaluationContext {
  opportunity: { title: string; description: string; outcome: string }
  evidence: Array<{ type: string; content: string; source?: string }>
  hypotheses: Array<{ description: string; status: string }>
  experiments: Array<{ type: string; description: string; successCriterion: string; effort: string; impact: string }>
  businessContext: {
    northStar: string
    targetSegment: string
    keyConstraints: string
  }
}

export function assembleEvaluationPrompt(ctx: EvaluationContext): string {
  return `# Evaluación de Oportunidad OST

## Oportunidad
**Título**: ${ctx.opportunity.title}
**Descripción**: ${ctx.opportunity.description || '(sin descripción)'}
**Outcome esperado**: ${ctx.opportunity.outcome || '(no definido)'}

## Contexto de negocio del proyecto
**Norte estratégico**: ${ctx.businessContext.northStar || '(no definido)'}
**Segmento objetivo**: ${ctx.businessContext.targetSegment || '(no definido)'}
**Restricciones clave**: ${ctx.businessContext.keyConstraints || '(no definidas)'}

## Evidencia (${ctx.evidence.length} items)
${ctx.evidence.length > 0
  ? ctx.evidence.map(e =>
      `- [${e.type.toUpperCase()}] ${e.content}${e.source ? `\n  Fuente: ${e.source}` : ''}`
    ).join('\n')
  : '(sin evidencia registrada)'}

## Hipótesis (${ctx.hypotheses.length})
${ctx.hypotheses.length > 0
  ? ctx.hypotheses.map(h => `- [${h.status}] ${h.description}`).join('\n')
  : '(sin hipótesis)'}

## Experimentos (${ctx.experiments.length})
${ctx.experiments.length > 0
  ? ctx.experiments.map(e =>
      `- [${e.type}] ${e.description || '(sin descripción)'}\n  Criterio de éxito: ${e.successCriterion}\n  Impacto: ${e.impact} | Esfuerzo: ${e.effort}`
    ).join('\n')
  : '(sin experimentos)'}

---

Por favor evalúa esta oportunidad y proporciona:

## Fortalezas
¿Qué evidencia y estructura sustentan bien esta oportunidad?

## Brechas
¿Qué falta, qué es débil, qué riesgos no están cubiertos?

## Recomendaciones
Acciones concretas y priorizadas para fortalecer esta oportunidad.

## Experimentos sugeridos
Propón 2-3 experimentos específicos con:
- Tipo (entrevista/prototipo/smoke_test/prueba_usabilidad/otro)
- Descripción
- Criterio de éxito medible
- Impacto estimado (bajo/medio/alto)
- Esfuerzo estimado (bajo/medio/alto)

Responde en español. Sé específico y accionable.`
}
```

---

## Step 5: Data hook

`src/hooks/use-ai-evaluation.ts`:

```typescript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { evaluateOpportunity, chatWithClaude } from '../lib/claude'
import { assembleEvaluationPrompt } from '../lib/evaluation-prompt'
import type { AIEvaluation, ChatMessage } from '../sections/ai-evaluation/components'

export function useAIEvaluation(opportunityId: string) {
  const [evaluations, setEvaluations] = useState<AIEvaluation[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [activeEvaluationId, setActiveEvaluationId] = useState<string | null>(null)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [loading, setLoading] = useState(true)

  async function fetchEvaluations() {
    const { data } = await supabase
      .from('ai_evaluations')
      .select('*')
      .eq('opportunity_id', opportunityId)
      .order('created_at', { ascending: false })

    if (data?.length) {
      setEvaluations(data)
      const latest = data[0]
      setActiveEvaluationId(latest.id)
      await fetchChatMessages(latest.id)
    }
    setLoading(false)
  }

  async function fetchChatMessages(evaluationId: string) {
    const { data } = await supabase
      .from('ai_chat_messages')
      .select('*')
      .eq('evaluation_id', evaluationId)
      .order('created_at', { ascending: true })

    setChatMessages(data ?? [])
  }

  useEffect(() => { if (opportunityId) fetchEvaluations() }, [opportunityId])

  async function createEvaluation(context: Parameters<typeof assembleEvaluationPrompt>[0]) {
    setIsEvaluating(true)
    try {
      const prompt = assembleEvaluationPrompt(context)
      const responseText = await evaluateOpportunity(prompt)

      // Append-only: always insert, never update
      const { data: evaluation } = await supabase
        .from('ai_evaluations')
        .insert({
          opportunity_id: opportunityId,
          prompt_snapshot: context,
          response_text: responseText,
        })
        .select()
        .single()

      if (evaluation) {
        setActiveEvaluationId(evaluation.id)
        await fetchEvaluations()
      }
    } finally {
      setIsEvaluating(false)
    }
  }

  async function sendChatMessage(content: string) {
    if (!activeEvaluationId) return

    // Save user message
    await supabase.from('ai_chat_messages').insert({
      evaluation_id: activeEvaluationId,
      role: 'user',
      content,
    })

    // Get current messages for context
    const currentMessages = [...chatMessages, { role: 'user' as const, content }]
    setChatMessages(prev => [...prev, { id: 'temp-user', role: 'user', content, createdAt: new Date().toISOString() }])

    setIsChatLoading(true)
    try {
      const activeEval = evaluations.find(e => e.id === activeEvaluationId)
      const assistantResponse = await chatWithClaude(
        activeEval?.responseText ?? '',
        currentMessages.map(m => ({ role: m.role, content: m.content })),
        content
      )

      // Save assistant message
      await supabase.from('ai_chat_messages').insert({
        evaluation_id: activeEvaluationId,
        role: 'assistant',
        content: assistantResponse,
      })

      await fetchChatMessages(activeEvaluationId)
    } finally {
      setIsChatLoading(false)
    }
  }

  const latestEvaluation = evaluations[0] ?? null

  return {
    evaluations,
    latestEvaluation,
    chatMessages,
    isEvaluating,
    isChatLoading,
    loading,
    createEvaluation,
    sendChatMessage,
  }
}
```

---

## Step 6: Page

`src/pages/AIEvaluationPage.tsx`:

```typescript
import { useParams, useNavigate } from 'react-router-dom'
import { useAIEvaluation } from '../hooks/use-ai-evaluation'
import { useOpportunityDetail } from '../hooks/use-opportunity-detail'
import { useBusinessContext } from '../hooks/use-business-context'
import { useProject } from '../contexts/ProjectContext'
import { ShellWrapper } from '../components/ShellWrapper'
import { AIEvaluation } from '../sections/ai-evaluation/components'

export function AIEvaluationPage() {
  const { opportunityId } = useParams<{ opportunityId: string }>()
  const navigate = useNavigate()
  const { currentProject } = useProject()

  const { opportunity, evidence, hypotheses } = useOpportunityDetail(opportunityId!)
  const { context } = useBusinessContext(currentProject?.id ?? '')
  const {
    latestEvaluation, chatMessages, isEvaluating, isChatLoading,
    createEvaluation, sendChatMessage
  } = useAIEvaluation(opportunityId!)

  const handleNewEvaluation = () => {
    if (!opportunity) return
    const allExperiments = hypotheses.flatMap(h => h.experiments ?? [])
    createEvaluation({
      opportunity: {
        title: opportunity.title,
        description: opportunity.description,
        outcome: opportunity.outcome,
      },
      evidence,
      hypotheses: hypotheses.map(h => ({ description: h.description, status: h.status })),
      experiments: allExperiments.map(e => ({
        type: e.type,
        description: e.description,
        successCriterion: e.successCriterion,
        effort: e.effort,
        impact: e.impact,
      })),
      businessContext: {
        northStar: context?.northStar?.value ?? '',
        targetSegment: context?.targetSegment?.value ?? '',
        keyConstraints: context?.keyConstraints?.value ?? '',
      },
    })
  }

  return (
    <ShellWrapper>
      <AIEvaluation
        opportunity={opportunity ?? { id: opportunityId!, title: '' }}
        project={currentProject ?? { id: '', name: '' }}
        latestEvaluation={latestEvaluation}
        chatMessages={chatMessages}
        isEvaluating={isEvaluating}
        isChatLoading={isChatLoading}
        onNewEvaluation={handleNewEvaluation}
        onSendChatMessage={sendChatMessage}
        onApplySuggestion={(suggestion) => {
          // Navigate to OST tree with suggestion in state for display
          navigate(`/ost-tree`, { state: { pendingSuggestion: suggestion } })
        }}
        onBack={() => navigate(`/opportunity/${opportunityId}`)}
      />
    </ShellWrapper>
  )
}
```

---

## Acceptance criteria

Use `sections/ai-evaluation/tests.md` as the full checklist. Key items:

- [ ] "Nueva evaluación" button assembles full prompt and calls Claude
- [ ] Evaluation result displays in left panel with 4 collapsible sections
- [ ] Sections collapse/expand smoothly
- [ ] Chat panel on right shows conversation history
- [ ] User messages right-aligned, Claude messages left-aligned
- [ ] Typing indicator (3 bouncing dots) shows while Claude responds
- [ ] "Aplicar sugerencia al OST" button appears on assistant messages with suggestions
- [ ] Each evaluation is a new DB record (never updates existing)
- [ ] Layout: two columns on desktop, stacked on mobile
- [ ] Business context (northStar, targetSegment, keyConstraints) included in prompt
