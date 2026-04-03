# OST Tree — UI Tests

## Toolbar
- [ ] Shows project name + total opportunity count (excluding archived)
- [ ] View mode toggle: "Lista" and "Árbol" buttons; active has white bg on slate background
- [ ] "Nueva" button calls `onCreateOpportunity(null)` for root opportunity

## List View (default)
- [ ] Root opportunities (parentId === null) are shown at depth 0
- [ ] Children are indented with `paddingLeft: 12 + depth * 20px`
- [ ] Vertical line connector shown for expanded parent nodes
- [ ] Expand chevron is invisible (not hidden) when node has no children
- [ ] Clicking expand/collapse toggles and calls `onToggleExpand(id)`
- [ ] Clicking node row (not on chevron) calls `onSelectOpportunity(id)` and highlights with red bg
- [ ] Clicking already-selected node deselects (closes panel)
- [ ] Discarded opportunities show line-through text and grey status dot
- [ ] Active opportunities show red status dot
- [ ] Evidence count shown with FileText icon (hidden if 0)
- [ ] Hypothesis count shown as `active/total` with Lightbulb icon (hidden if 0)
- [ ] Experiment count shown with Beaker icon (hidden if 0)
- [ ] Action menu button appears on hover (opacity-0 group-hover:opacity-100)

## Action Menu
- [ ] "Añadir oportunidad hija" calls `onCreateOpportunity(opportunity.id)`
- [ ] "Marcar como descartada" → calls `onChangeStatus(id, 'descartada')` when status is activa
- [ ] "Marcar como activa" → calls `onChangeStatus(id, 'activa')` when status is descartada
- [ ] "Archivar" calls `onArchiveOpportunity(id)` in red color
- [ ] Clicking outside menu closes it

## Tree View
- [ ] Shows visual cards with connecting lines (vertical + horizontal)
- [ ] Root opportunities side by side with gap
- [ ] Cards show title, status dot, evidence/hypothesis/experiment counts
- [ ] Discarded cards have 50% opacity and line-through text
- [ ] Clicking card calls `onSelectOpportunity(id)`

## Opportunity Side Panel
- [ ] Slides in from right when opportunity is selected
- [ ] Mobile: full-width with black backdrop; desktop: fixed `w-[360px]` at right
- [ ] Clicking mobile backdrop deselects and closes panel
- [ ] X button closes panel
- [ ] Shows status badge (red for activa, slate for descartada)
- [ ] "Editar" button enters editing mode for title and description
- [ ] In editing mode: input fields visible, Save/Cancel buttons
- [ ] "Guardar" calls `onSave(id, title, description)` and exits edit mode
- [ ] "Cancelar" reverts to original values and exits edit mode
- [ ] Summary section: 3 stat boxes (Evidencia, Hipótesis active/total, Exp.)
- [ ] Hypotheses section shown if hypotheses exist; badges colored by status
- [ ] Recent evidence section: up to 3 items with type icon and source
- [ ] "Ver detalle completo" calls `onNavigateToDetail(opportunity.id)`

## Empty State
- [ ] When no opportunities exist in list view, shows icon + message + create button
- [ ] When no opportunities in tree view, shows simple text message

## Bottom Bar
- [ ] "Celebración & Aprendizaje" label + rotating celebration text (decorative)
