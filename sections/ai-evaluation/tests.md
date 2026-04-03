# AI Evaluation — UI Tests

## Header / Navigation
- [ ] Breadcrumb: back arrow + opportunity title (truncated, max 160px) + "/" + "Evaluación IA"
- [ ] Clicking back arrow calls `onNavigateBack()`
- [ ] "Nueva evaluación" button visible in header
- [ ] Button disabled and shows Zap + "Evaluando…" (animate-pulse) when `isEvaluating === true`
- [ ] On mobile shows "Evaluar"; on sm+ shows "Nueva evaluación"
- [ ] Clicking "Nueva evaluación" calls `onEvaluate(opportunity.id)`

## Analysis Panel (left column)

### Empty state
- [ ] Shows red-tinted icon, "Sin evaluaciones todavía" heading, description text
- [ ] "Evaluar ahora" button calls `onEvaluate(opportunity.id)`

### With evaluation
- [ ] Shows "Análisis Claude" label + Sparkles icon + date of latest evaluation
- [ ] Unread suggestion badge visible when last conversation message is from assistant (pulse dot + "Sugerencia lista")
- [ ] 4 collapsible sections rendered: Fortalezas, Brechas, Recomendaciones, Experimentos sugeridos
- [ ] Each section collapsed by default (-rotate-90 chevron)
- [ ] Each section has color-coded icon (emerald, amber, blue, rose)
- [ ] Expanding section shows content with whitespace-pre-line
- [ ] When evaluations.length > 1, shows "N evaluaciones en historial" count below sections

## Chat Panel (right column)

### Empty state
- [ ] Shows MessageSquare icon + "Pregunta sobre el análisis" (if has evaluation) or "Evalúa primero" (if not)
- [ ] Description changes based on whether evaluation exists

### With messages
- [ ] User messages right-aligned, slate-100 dark:slate-800 background, rounded-tr-sm
- [ ] Assistant messages left-aligned, white dark:slate-900 with border, rounded-tl-sm
- [ ] User avatar: slate circle with User icon
- [ ] Assistant avatar: red-500 circle with Bot icon (white)
- [ ] Timestamp shown below each message in IBM Plex Mono (HH:MM format)
- [ ] When `isSendingMessage === true`, typing indicator shown: 3 dots with bounce animation (staggered 150ms)
- [ ] Auto-scroll to bottom on new messages

### Apply suggestion button
- [ ] Shown only when `message.hasSuggestion === true` AND `message.suggestionSummary` exists
- [ ] Button shows CheckCheck icon + "Aplicar: {suggestionSummary}"
- [ ] Button calls `onApplySuggestion(message.id)`
- [ ] Button styled: red-tinted, border, small text

### Input area
- [ ] Textarea placeholder: "Pide un cambio concreto: ajusta hipótesis, propón experimento…"
- [ ] Send button (Send icon) right of textarea
- [ ] Send button disabled when message empty or `isSendingMessage === true`
- [ ] Enter key sends message (not Shift+Enter)
- [ ] Shift+Enter inserts new line
- [ ] Sending clears the input
- [ ] Footer hint: "Enter para enviar · Shift+Enter nueva línea"
- [ ] Message count badge shown in chat header when conversation.length > 0

## Responsiveness
- [ ] On lg+: two-column layout side by side
- [ ] On mobile: single column, analysis panel above chat panel
- [ ] Chat panel has minimum height `min-h-[420px]`
