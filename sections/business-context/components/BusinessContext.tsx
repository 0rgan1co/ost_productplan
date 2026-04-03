import { useState } from 'react'
import {
  Target, Users, ShieldAlert, Sparkles, Check, X,
  Info, CheckCircle2
} from 'lucide-react'
import type { BusinessContextProps, BusinessContext as BusinessContextType } from '../types'

// ── Field config ──────────────────────────────────────────────────────────────

const FIELDS: {
  key: keyof BusinessContextType
  label: string
  description: string
  placeholder: string
  icon: typeof Target
  accentClass: string
}[] = [
  {
    key: 'northStar',
    label: 'Norte estratégico',
    description: 'El outcome principal que quieres lograr en los próximos 12 meses.',
    placeholder: 'Ej: Lograr que el 40% de usuarios activos repitan la acción clave semanalmente en el primer mes, como indicador de retención a 90 días.',
    icon: Target,
    accentClass: 'text-red-500 bg-red-50 dark:bg-red-950/40',
  },
  {
    key: 'targetSegment',
    label: 'Segmento objetivo',
    description: 'Quién es tu usuario/cliente principal: sus trabajos, dolores y ganancias.',
    placeholder: 'Ej: Jóvenes 18-28 con ansiedad leve que usan apps de bienestar pero abandonan. Dolor: requieren demasiado tiempo. Ganancia: sentirse en control con mínimo esfuerzo.',
    icon: Users,
    accentClass: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40',
  },
  {
    key: 'keyConstraints',
    label: 'Restricciones clave',
    description: 'Límites técnicos, regulatorios o de negocio que Claude debe considerar al evaluar.',
    placeholder: 'Ej: No podemos almacenar datos de salud en servidores fuera de la UE. Budget de desarrollo: 2 sprints por trimestre. No podemos requerir registro para el onboarding.',
    icon: ShieldAlert,
    accentClass: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40',
  },
]

// ── Context field card ────────────────────────────────────────────────────────

function ContextFieldCard({
  fieldKey, label, description, placeholder, icon: Icon, accentClass,
  value, updatedAt, isSaving, onSave,
}: {
  fieldKey: keyof BusinessContextType
  label: string
  description: string
  placeholder: string
  icon: typeof Target
  accentClass: string
  value: string
  updatedAt: string | null
  isSaving?: boolean
  onSave?: (field: keyof BusinessContextType, value: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const hasContent = value.trim().length > 0

  function handleSave() {
    onSave?.(fieldKey, draft.trim())
    setEditing(false)
  }

  function handleCancel() {
    setDraft(value)
    setEditing(false)
  }

  return (
    <div className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden transition-all duration-150 ${
      editing
        ? 'border-red-300 dark:border-red-700/60 shadow-sm shadow-red-100 dark:shadow-none'
        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
    }`}>
      {/* Card header */}
      <div className="flex items-start gap-3 px-5 pt-5 pb-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${accentClass}`}>
          <Icon size={15} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</span>
            {hasContent && !editing && (
              <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>

      {/* Content area */}
      <div className="px-5 pb-5">
        {editing ? (
          <div className="space-y-3">
            <textarea
              autoFocus
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSave()
                if (e.key === 'Escape') handleCancel()
              }}
              placeholder={placeholder}
              rows={4}
              className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-3 text-slate-700 dark:text-slate-300 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent resize-none leading-relaxed"
            />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <p className="hidden sm:block text-[10px] text-slate-400 font-['IBM_Plex_Mono']">
                ⌘+Enter guardar · Esc cancelar
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X size={12} /> Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white rounded-lg transition-colors"
                >
                  <Check size={12} /> Guardar
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => { setDraft(value); setEditing(true) }}
            className="w-full text-left group"
          >
            {hasContent ? (
              <div className="space-y-2">
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
                  {value}
                </p>
                <p className="text-[10px] text-slate-400 font-['IBM_Plex_Mono']">
                  {updatedAt
                    ? `Actualizado ${new Date(updatedAt).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })}`
                    : 'Sin fecha'}
                  {' '}· <span className="group-hover:text-slate-500 transition-colors">Editar</span>
                </p>
              </div>
            ) : (
              <div className="border border-dashed border-slate-200 dark:border-slate-700 rounded-xl px-4 py-5 group-hover:border-slate-300 dark:group-hover:border-slate-600 transition-colors">
                <p className="text-sm text-slate-400 dark:text-slate-600 leading-relaxed">
                  {placeholder}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium group-hover:text-slate-500 dark:group-hover:text-slate-400 transition-colors">
                  Clic para agregar contexto →
                </p>
              </div>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export function BusinessContext({
  project,
  context,
  isSaving,
  onSaveField,
}: BusinessContextProps) {
  const completedCount = FIELDS.filter(f => context[f.key].value.trim().length > 0).length

  const completionConfig = [
    { label: 'Sin contexto', color: 'text-slate-400', bg: 'bg-slate-200 dark:bg-slate-700' },
    { label: 'Contexto parcial', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-400' },
    { label: 'Contexto parcial', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-400' },
    { label: 'Contexto completo', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500' },
  ][completedCount]

  return (
    <div className="flex flex-col min-h-full bg-slate-50 dark:bg-slate-950 font-sans">

      {/* ── Header ── */}
      <div className="flex-shrink-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs text-slate-400 truncate">{project.name}</span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Contexto de negocio</span>
          </div>

          {/* Completion badge */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex gap-1">
              {FIELDS.map((_, i) => (
                <div
                  key={i}
                  className={`w-5 h-1.5 rounded-full transition-colors ${
                    i < completedCount
                      ? completionConfig.bg
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <span className={`text-[10px] font-medium font-['IBM_Plex_Mono'] ${completionConfig.color}`}>
              {completedCount}/3
            </span>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-6 space-y-4">

        {/* Info banner */}
        <div className="flex items-start gap-3 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="w-6 h-6 rounded-lg bg-red-50 dark:bg-red-950/40 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Info size={12} className="text-red-500" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-0.5">
              Este contexto se incluye automáticamente en cada evaluación IA
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              Claude lo usa para calibrar sus recomendaciones según tu norte estratégico, tu segmento y tus restricciones.
              Cuanto más completo, más relevante y accionable es el análisis.
            </p>
          </div>
          <div className="flex-shrink-0">
            <Sparkles size={13} className="text-red-400 mt-0.5" />
          </div>
        </div>

        {/* Field cards */}
        {FIELDS.map(field => (
          <ContextFieldCard
            key={field.key}
            fieldKey={field.key}
            label={field.label}
            description={field.description}
            placeholder={field.placeholder}
            icon={field.icon}
            accentClass={field.accentClass}
            value={context[field.key].value}
            updatedAt={context[field.key].updatedAt}
            isSaving={isSaving}
            onSave={onSaveField}
          />
        ))}
      </div>
    </div>
  )
}
