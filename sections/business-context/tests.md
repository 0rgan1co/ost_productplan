# Business Context — UI Tests

## Header
- [ ] Shows project name + "/" + "Contexto de negocio"
- [ ] Completion indicator: 3 progress bars + "X/3" count
- [ ] 0 fields complete: all bars slate, "Sin contexto" label (slate)
- [ ] 1-2 fields complete: amber bars for completed, "Contexto parcial" label (amber)
- [ ] 3 fields complete: emerald bars, "Contexto completo" label (emerald)

## Info Banner
- [ ] Shows Info icon (red-tinted box), heading, description about AI context use
- [ ] Sparkles icon on right
- [ ] Not dismissible (informational, always visible)

## Field Cards

### View mode (field empty)
- [ ] Shows icon with accent color, label, description
- [ ] Dashed border placeholder with example text in grey
- [ ] "Clic para agregar contexto →" hint text
- [ ] Clicking card/placeholder enters edit mode

### View mode (field filled)
- [ ] Shows icon, label, CheckCircle2 (emerald) next to label
- [ ] Description shown below label
- [ ] Field content shown in full (whitespace-pre-wrap)
- [ ] Timestamp shown: "Actualizado DD MMM YYYY · Editar"
- [ ] Clicking card enters edit mode

### Edit mode
- [ ] Card border turns red (border-red-300 dark:border-red-700)
- [ ] Textarea appears (autoFocus), pre-filled with current value
- [ ] Placeholder example text shown when empty
- [ ] Cmd/Ctrl+Enter saves (calls onSaveField and exits edit mode)
- [ ] Escape cancels (reverts to original and exits edit mode)
- [ ] "Guardar" button calls `onSaveField(field, value.trim())` and exits edit mode
- [ ] "Cancelar" button reverts and exits edit mode
- [ ] "Guardar" button disabled when `isSaving === true`
- [ ] Keyboard hint "⌘+Enter guardar · Esc cancelar" shown (hidden on mobile)

## Three Fields
- [ ] northStar: Target icon (red accent), "Norte estratégico"
- [ ] targetSegment: Users icon (blue accent), "Segmento objetivo"
- [ ] keyConstraints: ShieldAlert icon (amber accent), "Restricciones clave"

## Responsiveness
- [ ] Single column layout
- [ ] Max width `max-w-3xl` centered
- [ ] On sm+: Save/Cancel buttons right-aligned with keyboard hint on left
- [ ] On mobile: buttons shown without keyboard hint
