# Opportunity Detail — UI Tests

## Header / Navigation
- [ ] Breadcrumb shows back arrow + project name (truncated on mobile) + "/" + opportunity title
- [ ] Clicking back arrow calls `onNavigateBack()`
- [ ] "Evaluar con IA" button visible, sticky at top
- [ ] Clicking "Evaluar con IA" calls `onNavigateToAIEvaluation(opportunity.id)`
- [ ] On mobile, button shows "IA" only; on sm+ shows "Evaluar con IA"

## Opportunity Info Section (Collapsible)
- [ ] Section shows "Oportunidad activa" or "Oportunidad descartada" based on status
- [ ] Collapsed by default (defaultOpen=false)
- [ ] "Editar" button visible in section header when not editing
- [ ] In view mode: shows title (h1), description, outcome pill (if exists)
- [ ] In edit mode: inputs for title, description, outcome; Save/Cancel buttons
- [ ] Save calls `onUpdateOpportunity(opportunity.id, { title, description, outcome })`
- [ ] Cancel reverts all values

## Top Experiments Section
- [ ] Always visible (not inside collapsible)
- [ ] Shows "Top Experimentos" heading with Trophy icon and "impacto / esfuerzo" badge
- [ ] Empty state: dashed border card with "Sin experimentos aún." message
- [ ] 3 cards in responsive grid (1 col mobile, 3 col sm+)
- [ ] Rank 1 card: red background accent, red score number, red ring
- [ ] Each card shows: rank number, score (to 1 decimal), type badge, status badge, description, success criterion box, effort/impact dots, hypothesis title
- [ ] Effort dots use red color, impact dots use rose color

## Hypotheses Section (Collapsible)
- [ ] Shows count badge
- [ ] "Añadir" action button in section header
- [ ] Clicking "Añadir" shows AddHypothesisForm above list
- [ ] AddHypothesisForm has textarea with template placeholder text
- [ ] Save disabled when description is empty
- [ ] Save calls `onAddHypothesis({ description })`
- [ ] Empty state: "Sin hipótesis todavía."

### Hypothesis Item
- [ ] Shows expand/collapse chevron
- [ ] Shows Lightbulb icon + status badge (clickable dropdown) + description (line-clamp-2)
- [ ] Delete (Trash2) button always visible
- [ ] Delete calls `onDeleteHypothesis(id)`
- [ ] Status dropdown: to do / en curso / terminada
- [ ] Selecting "terminada" opens result capture textarea inside expanded area
- [ ] Result textarea: Save calls `onChangeHypothesisStatus(id, 'terminada', result)`
- [ ] If hypothesis has result (terminada), shows result in white card
- [ ] Experiments nested inside expanded area with "Experimentos" label

### Experiment Card
- [ ] Shows type badge (IBM Plex Mono, uppercase) + status badge
- [ ] Description truncated (line-clamp-2) in collapsed state
- [ ] Effort/impact dot scales shown (hidden on mobile)
- [ ] Clicking status badge advances to next status
- [ ] Advancing to "terminada" shows result capture inline (NOT expand toggle area)
- [ ] Result capture: textarea + "Completar" button + Cancel
- [ ] Clicking card header (not status) expands/collapses details
- [ ] Expanded: shows success criterion in red-tinted box, result if exists

### Add Experiment Form
- [ ] Form appears at bottom of hypothesis expanded area
- [ ] Type selector (entrevista, prototipo, smoke_test, prueba_usabilidad, otro)
- [ ] Description textarea
- [ ] Success criterion textarea with red border (mandatory indicator)
- [ ] Effort selector: bajo/medio/alto pill buttons (red when selected)
- [ ] Impact selector: bajo/medio/alto pill buttons (rose when selected)
- [ ] Save disabled when successCriterion is empty
- [ ] Save calls `onAddExperiment(hypothesisId, { type, description, successCriterion, effort, impact })`

## Evidence Section (Collapsible)
- [ ] Shows count badge
- [ ] "Añadir"/"Cerrar" toggle button in section header
- [ ] Evidence type selector: Cita / Hecho / Observación
- [ ] Content textarea
- [ ] Source input ONLY visible when type === 'cita'
- [ ] Save calls `onAddEvidence({ type, content, source: type === 'cita' ? source : null })`
- [ ] Empty state: "Sin evidencia todavía."
- [ ] Each evidence item shows: type icon + type label (uppercase mono) + content + source (if cita)
- [ ] Cita content displays in italic
- [ ] Delete icon visible on hover, calls `onDeleteEvidence(id)`
