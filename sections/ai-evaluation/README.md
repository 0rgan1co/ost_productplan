# Section 4 — AI Evaluation

## Overview

AI evaluation workspace per opportunity. The team requests a Claude Sonnet analysis of the opportunity, views the structured evaluation results with collapsible sections, and continues a chat conversation to refine the analysis. Includes an "Aplicar sugerencia al OST" button in assistant messages that contain concrete suggestions.

## User Flows

1. **Arrive from Opportunity Detail** — via "Evaluar con IA" button
2. **Request evaluation** — Click "Nueva evaluación"; triggers `onEvaluate(opportunityId)`; button shows loading state (Zap + animate-pulse)
3. **View analysis** — Left panel shows latest evaluation with 4 collapsible sections (Fortalezas, Brechas, Recomendaciones, Experimentos sugeridos), each with color-coded icon
4. **Continue chat** — Right panel shows conversation; type message, press Enter or click send button
5. **Apply suggestion** — When Claude message has `hasSuggestion: true`, shows "Aplicar: {summary}" button → calls `onApplySuggestion(messageId)`
6. **View evaluation history** — Count shown below sections when evaluations.length > 1
7. **Unread suggestion indicator** — Pulse badge in left panel header when last conversation message is from assistant
8. **Back to Opportunity Detail** — Breadcrumb arrow

## Components

- `AIEvaluation` — Full view with two-column layout

## Layout

- Max width `max-w-6xl`
- Two-column on `lg+`: left `42%` (analysis) + right flex-1 (chat)
- Single column stacked on mobile (analysis then chat)
- Chat panel is a flex column with scrollable message area and fixed input at bottom

## Section Icons

| Section | Icon | Color |
|---------|------|-------|
| Fortalezas | TrendingUp | emerald |
| Brechas | AlertCircle | amber |
| Recomendaciones | Lightbulb | blue |
| Experimentos sugeridos | FlaskConical | rose |

## Chat UX Details

- User messages: right-aligned, slate bg, rounded-tr-sm
- Assistant messages: left-aligned, white/slate-900 border, rounded-tl-sm
- Typing indicator: 3 animated dots (bounce with staggered delay)
- Enter to send, Shift+Enter for new line
- Auto-scroll to latest message on new message
- Send button disabled when message empty or while sending
