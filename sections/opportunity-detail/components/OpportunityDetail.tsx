import { useState, useRef } from 'react'
import {
  ArrowLeft, Sparkles, Quote, CheckCircle2, Eye,
  Plus, Trash2, ChevronDown,
  Beaker, Lightbulb, FileText, Check, X,
  Trophy, Pencil, Zap, ChevronRight,
} from 'lucide-react'
import type {
  OpportunityDetailProps, EvidenceType,
  Hypothesis, HypothesisStatus, Experiment, ExperimentStatus, ExperimentType, EffortImpact,
} from '../types'

// ── Constants ────────────────────────────────────────────────────────────────

const EVIDENCE_ICONS: Record<EvidenceType, typeof Quote> = {
  cita: Quote,
  hecho: CheckCircle2,
  observacion: Eye,
}

const EVIDENCE_LABELS: Record<EvidenceType, string> = {
  cita: 'Cita',
  hecho: 'Hecho',
  observacion: 'Observación',
}

const HYPOTHESIS_STATUS_STYLES: Record<HypothesisStatus, string> = {
  'to do':     'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
  'en curso':  'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400',
  'terminada': 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500',
}

const EXPERIMENT_STATUS_STYLES: Record<ExperimentStatus, string> = {
  'to do':    'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
  'en curso': 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
  terminada:  'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500',
}

const EXPERIMENT_NEXT: Record<ExperimentStatus, ExperimentStatus> = {
  'to do':    'en curso',
  'en curso': 'terminada',
  terminada:  'to do',
}

const EXPERIMENT_TYPES: ExperimentType[] = [
  'entrevista', 'prototipo', 'smoke_test', 'prueba_usabilidad', 'otro',
]

const EXPERIMENT_TYPE_LABELS: Record<ExperimentType, string> = {
  entrevista:       'Entrevista',
  prototipo:        'Prototipo',
  smoke_test:       'Smoke test',
  prueba_usabilidad: 'Prueba de usabilidad',
  otro:             'Otro',
}

const EFFORT_SCORE: Record<EffortImpact, number> = { bajo: 1, medio: 2, alto: 3 }

// ── Collapsible section ───────────────────────────────────────────────────────

function CollapsibleSection({
  icon: Icon, title, count, defaultOpen = true, action, children,
}: {
  icon: typeof FileText; title: string; count?: number
  defaultOpen?: boolean; action?: React.ReactNode; children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const contentRef = useRef<HTMLDivElement>(null)
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
      <button
        onClick={() => setOpen(p => !p)}
        className="w-full flex items-center gap-2.5 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left group"
      >
        <Icon size={14} className="text-slate-400 dark:text-slate-500 flex-shrink-0" />
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex-1">{title}</span>
        {count !== undefined && (
          <span className="text-[10px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-['IBM_Plex_Mono']">{count}</span>
        )}
        {action && <div onClick={e => e.stopPropagation()}>{action}</div>}
        <ChevronDown size={14} className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-0' : '-rotate-90'}`} />
      </button>
      <div className={`grid transition-all duration-200 ease-in-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden" ref={contentRef}>
          <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-4">{children}</div>
        </div>
      </div>
    </div>
  )
}

// ── Dot scale (effort / impact visual) ────────────────────────────────────────

function DotScale({ value, color = 'red' }: { value: EffortImpact; color?: 'red' | 'rose' }) {
  const filled = EFFORT_SCORE[value]
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 3 }).map((_, i) => (
        <span key={i} className={`w-2 h-2 rounded-full ${
          i < filled
            ? color === 'red' ? 'bg-red-400 dark:bg-red-500' : 'bg-rose-400 dark:bg-rose-500'
            : 'bg-slate-200 dark:bg-slate-700'
        }`} />
      ))}
    </div>
  )
}

// ── Add Experiment form ───────────────────────────────────────────────────────

function AddExperimentForm({
  hypothesisId, onSave, onCancel,
}: {
  hypothesisId: string
  onSave?: (hypothesisId: string, data: Omit<Experiment, 'id' | 'hypothesisId' | 'priorityScore' | 'result' | 'status'>) => void
  onCancel: () => void
}) {
  const [type, setType] = useState<ExperimentType>('prototipo')
  const [description, setDescription] = useState('')
  const [successCriterion, setSuccessCriterion] = useState('')
  const [effort, setEffort] = useState<EffortImpact>('medio')
  const [impact, setImpact] = useState<EffortImpact>('medio')

  function handleSave() {
    if (!successCriterion.trim()) return
    onSave?.(hypothesisId, { type, description, successCriterion: successCriterion.trim(), effort, impact })
    onCancel()
  }

  return (
    <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3 mt-2">
      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono']">Nuevo experimento</p>

      <div>
        <label className="text-[10px] text-slate-400 block mb-1">Tipo</label>
        <select
          value={type}
          onChange={e => setType(e.target.value as ExperimentType)}
          className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent"
        >
          {EXPERIMENT_TYPES.map(t => <option key={t} value={t}>{EXPERIMENT_TYPE_LABELS[t]}</option>)}
        </select>
      </div>

      <div>
        <label className="text-[10px] text-slate-400 block mb-1">Descripción</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={2}
          placeholder="Qué vas a hacer..."
          className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent resize-none leading-relaxed"
        />
      </div>

      <div>
        <label className="text-[10px] text-slate-400 block mb-1">Criterio de éxito <span className="text-red-400">*</span></label>
        <textarea
          value={successCriterion}
          onChange={e => setSuccessCriterion(e.target.value)}
          rows={2}
          placeholder="Qué resultado contaría como validación..."
          className="w-full text-xs bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent resize-none leading-relaxed"
        />
      </div>

      <div className="flex items-center gap-6">
        <div>
          <label className="text-[10px] text-slate-400 block mb-1.5">Esfuerzo</label>
          <div className="flex items-center gap-1">
            {(['bajo', 'medio', 'alto'] as EffortImpact[]).map(v => (
              <button key={v} onClick={() => setEffort(v)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors capitalize ${effort === v ? 'bg-red-400 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-[10px] text-slate-400 block mb-1.5">Impacto</label>
          <div className="flex items-center gap-1">
            {(['bajo', 'medio', 'alto'] as EffortImpact[]).map(v => (
              <button key={v} onClick={() => setImpact(v)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors capitalize ${impact === v ? 'bg-rose-400 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={handleSave}
          disabled={!successCriterion.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          <Check size={12} /> Guardar
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-1.5 text-xs text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}

// ── Experiment card ───────────────────────────────────────────────────────────

function ExperimentCard({
  experiment, onChangeStatus,
}: {
  experiment: Experiment
  onChangeStatus?: (id: string, status: ExperimentStatus, result?: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [pendingComplete, setPendingComplete] = useState(false)
  const [result, setResult] = useState('')

  function handleStatusClick(e: React.MouseEvent) {
    e.stopPropagation()
    const next = EXPERIMENT_NEXT[experiment.status]
    if (next === 'terminada') {
      setPendingComplete(true)
    } else {
      onChangeStatus?.(experiment.id, next)
    }
  }

  function handleConfirmResult() {
    onChangeStatus?.(experiment.id, 'terminada', result.trim() || undefined)
    setPendingComplete(false)
    setResult('')
  }

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(p => !p)}
        className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-['IBM_Plex_Mono'] text-[10px] uppercase tracking-wider text-slate-400">{EXPERIMENT_TYPE_LABELS[experiment.type]}</span>
            <button
              onClick={handleStatusClick}
              className={`text-[10px] px-1.5 py-0.5 rounded font-medium font-['IBM_Plex_Mono'] transition-opacity hover:opacity-70 ${EXPERIMENT_STATUS_STYLES[experiment.status]}`}
              title={`Cambiar a: ${EXPERIMENT_NEXT[experiment.status]}`}
            >
              {experiment.status}
            </button>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug line-clamp-2">{experiment.description}</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-3 text-[10px] text-slate-400">
            <div className="flex items-center gap-1"><span>Esf.</span><DotScale value={experiment.effort} /></div>
            <div className="flex items-center gap-1"><span>Imp.</span><DotScale value={experiment.impact} color="rose" /></div>
          </div>
          <ChevronDown size={13} className={`text-slate-400 transition-transform duration-150 ${expanded ? 'rotate-0' : '-rotate-90'}`} />
        </div>
      </button>

      {/* Result capture when completing */}
      {pendingComplete && (
        <div className="px-4 pb-3 pt-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 pt-2">Registra el resultado del experimento:</p>
          <textarea
            autoFocus
            value={result}
            onChange={e => setResult(e.target.value)}
            rows={2}
            placeholder="¿Qué aprendiste? ¿Se validó el criterio de éxito?"
            className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none leading-relaxed"
          />
          <div className="flex gap-2">
            <button onClick={handleConfirmResult}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors">
              <Check size={12} /> Completar
            </button>
            <button onClick={() => setPendingComplete(false)}
              className="px-3 py-1.5 text-xs text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className={`grid transition-all duration-200 ease-in-out ${expanded && !pendingComplete ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="px-4 pb-4 border-t border-slate-100 dark:border-slate-800 space-y-3 pt-3">
            <div>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono'] mb-1.5">Criterio de éxito</p>
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-lg px-3 py-2">
                <p className="text-xs text-red-700 dark:text-red-300 leading-relaxed font-['IBM_Plex_Mono']">{experiment.successCriterion}</p>
              </div>
            </div>
            {experiment.result && (
              <div>
                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono'] mb-1.5">Resultado</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2">{experiment.result}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Hypothesis item ───────────────────────────────────────────────────────────

function HypothesisItem({
  hypothesis, onChangeStatus, onDelete, onAddExperiment, onChangeExperimentStatus,
}: {
  hypothesis: Hypothesis
  onChangeStatus?: (id: string, status: HypothesisStatus, result?: string) => void
  onDelete?: (id: string) => void
  onAddExperiment?: (hypothesisId: string, data: Omit<Experiment, 'id' | 'hypothesisId' | 'priorityScore' | 'result' | 'status'>) => void
  onChangeExperimentStatus?: (id: string, status: ExperimentStatus, result?: string) => void
}) {
  const [expanded, setExpanded] = useState(hypothesis.status === 'en curso')
  const [pendingTerminar, setPendingTerminar] = useState(false)
  const [result, setResult] = useState('')
  const [showAddExp, setShowAddExp] = useState(false)
  const [showStatusMenu, setShowStatusMenu] = useState(false)

  const STATUSES: HypothesisStatus[] = ['to do', 'en curso', 'terminada']

  function handleStatusSelect(e: React.MouseEvent, status: HypothesisStatus) {
    e.stopPropagation()
    setShowStatusMenu(false)
    if (status === 'terminada') {
      setPendingTerminar(true)
      setExpanded(true)
    } else {
      onChangeStatus?.(hypothesis.id, status)
    }
  }

  function handleConfirmResult() {
    onChangeStatus?.(hypothesis.id, 'terminada', result.trim() || undefined)
    setPendingTerminar(false)
    setResult('')
  }

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <div className="flex items-start gap-3 px-4 py-3.5 bg-white dark:bg-slate-900">
        <button
          onClick={() => setExpanded(p => !p)}
          className="mt-0.5 flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        <Lightbulb size={14} className="text-slate-400 flex-shrink-0 mt-0.5" />

        <div className="flex-1 min-w-0">
          <div className="relative inline-block mb-1">
            <button
              onClick={e => { e.stopPropagation(); setShowStatusMenu(p => !p) }}
              className={`text-[10px] px-1.5 py-0.5 rounded font-medium font-['IBM_Plex_Mono'] transition-opacity hover:opacity-70 ${HYPOTHESIS_STATUS_STYLES[hypothesis.status]}`}
              title="Cambiar estado"
            >
              {hypothesis.status} ▾
            </button>
            {showStatusMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowStatusMenu(false)} />
                <div className="absolute left-0 top-6 z-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg py-1 min-w-[120px]">
                  {STATUSES.map(s => (
                    <button
                      key={s}
                      onClick={e => handleStatusSelect(e, s)}
                      className={`w-full text-left px-3 py-1.5 text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 ${
                        s === hypothesis.status ? 'font-semibold text-slate-700 dark:text-slate-200' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-snug line-clamp-2">{hypothesis.description}</p>
        </div>

        <button
          onClick={e => { e.stopPropagation(); onDelete?.(hypothesis.id) }}
          className="flex-shrink-0 p-1 text-slate-300 hover:text-red-400 transition-colors rounded"
          title="Eliminar hipótesis"
        >
          <Trash2 size={13} />
        </button>
      </div>

      <div className={`grid transition-all duration-200 ease-in-out ${expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-800/40 px-4 py-4 border-t border-slate-100 dark:border-slate-800 space-y-3">

            {pendingTerminar && (
              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Registra el resultado al terminar:</p>
                <textarea
                  autoFocus
                  value={result}
                  onChange={e => setResult(e.target.value)}
                  rows={2}
                  placeholder="¿Qué aprendiste? ¿Se validó la hipótesis?"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none leading-relaxed"
                />
                <div className="flex gap-2">
                  <button onClick={handleConfirmResult}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors">
                    <Check size={12} /> Guardar resultado
                  </button>
                  <button onClick={() => setPendingTerminar(false)}
                    className="px-3 py-1.5 text-xs text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {hypothesis.result && !pendingTerminar && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
                <p className="text-[10px] text-slate-400 font-['IBM_Plex_Mono'] uppercase tracking-wider mb-1">Resultado</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{hypothesis.result}</p>
              </div>
            )}

            {hypothesis.experiments.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono']">Experimentos</p>
                {hypothesis.experiments.map(exp => (
                  <ExperimentCard
                    key={exp.id}
                    experiment={exp}
                    onChangeStatus={onChangeExperimentStatus}
                  />
                ))}
              </div>
            )}

            {showAddExp ? (
              <AddExperimentForm
                hypothesisId={hypothesis.id}
                onSave={onAddExperiment}
                onCancel={() => setShowAddExp(false)}
              />
            ) : (
              <button
                onClick={() => setShowAddExp(true)}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-500 transition-colors"
              >
                <Plus size={12} /> Añadir experimento
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Top Experiment hero card ──────────────────────────────────────────────────

const RANK_STYLES = [
  { bg: 'bg-red-500', text: 'text-white', ring: 'ring-red-200 dark:ring-red-900', card: 'border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20' },
  { bg: 'bg-slate-200 dark:bg-slate-700', text: 'text-slate-600 dark:text-slate-300', ring: 'ring-slate-200 dark:ring-slate-700', card: 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900' },
  { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-500 dark:text-slate-400', ring: 'ring-slate-200 dark:ring-slate-700', card: 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900' },
]

function TopExperimentCard({ experiment, hypothesisTitle, priorityScore, rank }: {
  experiment: Experiment; hypothesisTitle: string; priorityScore: number; rank: number
}) {
  const style = RANK_STYLES[rank] ?? RANK_STYLES[2]
  return (
    <div className={`rounded-2xl border p-5 flex flex-col gap-3 ${style.card}`}>
      <div className="flex items-start justify-between">
        <div className={`w-7 h-7 rounded-full ${style.bg} ${style.ring} ring-2 flex items-center justify-center`}>
          <span className={`text-[11px] font-bold font-['IBM_Plex_Mono'] ${style.text}`}>{rank + 1}</span>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-slate-400 font-['IBM_Plex_Mono'] uppercase tracking-wider">Score</p>
          <p className={`text-xl font-bold font-['IBM_Plex_Mono'] ${rank === 0 ? 'text-red-500' : 'text-slate-600 dark:text-slate-300'}`}>{priorityScore.toFixed(1)}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-['IBM_Plex_Mono'] text-[10px] uppercase tracking-wider text-slate-400">{EXPERIMENT_TYPE_LABELS[experiment.type]}</span>
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium font-['IBM_Plex_Mono'] ${EXPERIMENT_STATUS_STYLES[experiment.status]}`}>{experiment.status}</span>
      </div>
      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{experiment.description}</p>
      <div className="bg-white dark:bg-slate-900 border border-red-100 dark:border-red-900/40 rounded-xl px-3 py-2.5">
        <p className="text-[10px] font-medium text-red-400 uppercase tracking-wider font-['IBM_Plex_Mono'] mb-1">Criterio de éxito</p>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{experiment.successCriterion}</p>
      </div>
      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5"><span>Esf.</span><DotScale value={experiment.effort} /></div>
          <div className="flex items-center gap-1.5"><span>Imp.</span><DotScale value={experiment.impact} color="rose" /></div>
        </div>
        <span className="text-[10px] text-slate-400 font-['IBM_Plex_Mono'] truncate max-w-[120px]">{hypothesisTitle}</span>
      </div>
    </div>
  )
}

// ── Add Hypothesis form ───────────────────────────────────────────────────────

function AddHypothesisForm({
  onSave, onCancel,
}: {
  onSave?: (data: Pick<Hypothesis, 'description'>) => void
  onCancel: () => void
}) {
  const [description, setDescription] = useState('')

  return (
    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
      <textarea
        autoFocus
        value={description}
        onChange={e => setDescription(e.target.value)}
        rows={3}
        placeholder="Creemos que si… [acción] entonces… [resultado esperado] porque… [supuesto clave]"
        className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent resize-none leading-relaxed"
      />
      <div className="flex gap-2">
        <button
          onClick={() => { if (description.trim()) { onSave?.({ description: description.trim() }); onCancel() } }}
          disabled={!description.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          <Check size={12} /> Guardar
        </button>
        <button onClick={onCancel}
          className="px-3 py-1.5 text-xs text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
          Cancelar
        </button>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export function OpportunityDetail({
  project,
  opportunity,
  evidence,
  hypotheses,
  topExperiments,
  onNavigateBack,
  onNavigateToAIEvaluation,
  onUpdateOpportunity,
  onAddEvidence,
  onDeleteEvidence,
  onAddHypothesis,
  onChangeHypothesisStatus,
  onDeleteHypothesis,
  onAddExperiment,
  onChangeExperimentStatus,
}: OpportunityDetailProps) {
  const [editingHeader, setEditingHeader] = useState(false)
  const [title, setTitle] = useState(opportunity.title)
  const [description, setDescription] = useState(opportunity.description)
  const [outcome, setOutcome] = useState(opportunity.outcome)
  const [showAddEvidence, setShowAddEvidence] = useState(false)
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('cita')
  const [evidenceContent, setEvidenceContent] = useState('')
  const [evidenceSource, setEvidenceSource] = useState('')
  const [showAddHypothesis, setShowAddHypothesis] = useState(false)

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950 font-sans">

      {/* ── Sticky header ── */}
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-0">
            <button onClick={onNavigateBack}
              className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors flex items-center gap-1 flex-shrink-0">
              <ArrowLeft size={13} />
              <span className="hidden sm:inline">{project.name}</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700 flex-shrink-0">/</span>
            <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{title}</span>
          </div>
          <button
            onClick={() => onNavigateToAIEvaluation?.(opportunity.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors flex-shrink-0 shadow-sm shadow-red-200 dark:shadow-none"
          >
            <Sparkles size={13} />
            <span className="hidden sm:inline">Evaluar con IA</span>
            <span className="sm:hidden">IA</span>
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-3">

        {/* ── Opportunity info — collapsible ── */}
        <CollapsibleSection
          icon={Zap}
          title={opportunity.status === 'activa' ? 'Oportunidad activa' : 'Oportunidad descartada'}
          defaultOpen={false}
          action={
            !editingHeader ? (
              <button onClick={() => setEditingHeader(true)}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors px-1.5 py-0.5">
                <Pencil size={10} /> Editar
              </button>
            ) : undefined
          }
        >
          {editingHeader ? (
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono'] block mb-1.5">Título</label>
                <input autoFocus value={title} onChange={e => setTitle(e.target.value)}
                  className="w-full text-base font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent" />
              </div>
              <div>
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono'] block mb-1.5">Descripción</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent resize-none leading-relaxed" />
              </div>
              <div>
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono'] block mb-1.5">Outcome</label>
                <input value={outcome} onChange={e => setOutcome(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => { onUpdateOpportunity?.(opportunity.id, { title, description, outcome }); setEditingHeader(false) }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors">
                  <Check size={12} /> Guardar
                </button>
                <button onClick={() => { setTitle(opportunity.title); setDescription(opportunity.description); setOutcome(opportunity.outcome); setEditingHeader(false) }}
                  className="px-3 py-1.5 text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <h1 className="text-base font-bold text-slate-900 dark:text-slate-50 leading-snug mb-1.5">{title}</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
              </div>
              {outcome && (
                <div className="flex items-start gap-2 bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2.5">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono'] flex-shrink-0 pt-0.5">Outcome</span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{outcome}</p>
                </div>
              )}
            </div>
          )}
        </CollapsibleSection>

        {/* ── TOP EXPERIMENTS ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Trophy size={15} className="text-red-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">Top Experimentos</h2>
            <span className="text-[10px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-['IBM_Plex_Mono']">impacto / esfuerzo</span>
          </div>
          {topExperiments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center">
              <p className="text-sm text-slate-400">Sin experimentos aún.</p>
              <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">Añade hipótesis y experimentos para ver el ranking.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {topExperiments.map((te, i) => (
                <TopExperimentCard
                  key={te.experiment.id}
                  experiment={te.experiment}
                  hypothesisTitle={te.hypothesisTitle}
                  priorityScore={te.priorityScore}
                  rank={i}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── HYPOTHESES ── */}
        <CollapsibleSection
          icon={Lightbulb}
          title="Hipótesis"
          count={hypotheses.length}
          defaultOpen={true}
          action={
            !showAddHypothesis ? (
              <button onClick={() => setShowAddHypothesis(true)}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-500 transition-colors px-1.5 py-0.5">
                <Plus size={11} /> Añadir
              </button>
            ) : undefined
          }
        >
          {showAddHypothesis && (
            <div className="mb-3">
              <AddHypothesisForm
                onSave={onAddHypothesis}
                onCancel={() => setShowAddHypothesis(false)}
              />
            </div>
          )}
          {hypotheses.length === 0 && !showAddHypothesis ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin hipótesis todavía.</p>
          ) : (
            <div className="space-y-2.5">
              {hypotheses.map(hyp => (
                <HypothesisItem
                  key={hyp.id}
                  hypothesis={hyp}
                  onChangeStatus={onChangeHypothesisStatus}
                  onDelete={onDeleteHypothesis}
                  onAddExperiment={onAddExperiment}
                  onChangeExperimentStatus={onChangeExperimentStatus}
                />
              ))}
            </div>
          )}
        </CollapsibleSection>

        {/* ── EVIDENCE ── */}
        <CollapsibleSection
          icon={FileText}
          title="Evidencia"
          count={evidence.length}
          defaultOpen={false}
          action={
            <button onClick={() => setShowAddEvidence(p => !p)}
              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-500 transition-colors px-1.5 py-0.5">
              {showAddEvidence ? <X size={11} /> : <Plus size={11} />}
              {showAddEvidence ? 'Cerrar' : 'Añadir'}
            </button>
          }
        >
          {showAddEvidence && (
            <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center gap-2">
                {(['cita', 'hecho', 'observacion'] as EvidenceType[]).map(t => (
                  <button key={t} onClick={() => setEvidenceType(t)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      evidenceType === t ? 'bg-red-500 text-white' : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-700 hover:border-red-300'
                    }`}>
                    {EVIDENCE_LABELS[t]}
                  </button>
                ))}
              </div>
              <textarea
                placeholder={evidenceType === 'cita' ? '"Texto de la cita del usuario..."' : 'Descripción...'}
                value={evidenceContent} onChange={e => setEvidenceContent(e.target.value)} rows={3}
                className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none placeholder-slate-400" />
              {evidenceType === 'cita' && (
                <input placeholder="Fuente (ej. Entrevista usuario #7) *" value={evidenceSource} onChange={e => setEvidenceSource(e.target.value)}
                  className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-red-400 placeholder-slate-400" />
              )}
              <div className="flex gap-2">
                <button onClick={() => {
                    onAddEvidence?.({ type: evidenceType, content: evidenceContent, source: evidenceType === 'cita' ? evidenceSource : null })
                    setShowAddEvidence(false); setEvidenceContent(''); setEvidenceSource('')
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors">
                  <Check size={12} /> Guardar
                </button>
                <button onClick={() => setShowAddEvidence(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
                  Cancelar
                </button>
              </div>
            </div>
          )}
          {evidence.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Sin evidencia todavía.</p>
          ) : (
            <ul className="space-y-3">
              {evidence.map(ev => {
                const Icon = EVIDENCE_ICONS[ev.type]
                return (
                  <li key={ev.id} className="flex gap-3 group">
                    <div className="flex-shrink-0 mt-0.5 w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <Icon size={12} className="text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider font-['IBM_Plex_Mono'] block mb-0.5">{EVIDENCE_LABELS[ev.type]}</span>
                      <p className={`text-sm leading-relaxed ${ev.type === 'cita' ? 'italic text-slate-600 dark:text-slate-300' : 'text-slate-600 dark:text-slate-300'}`}>{ev.content}</p>
                      {ev.source && <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-['IBM_Plex_Mono']">{ev.source}</p>}
                    </div>
                    <button onClick={() => onDeleteEvidence?.(ev.id)}
                      className="flex-shrink-0 opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-red-400 transition-all">
                      <Trash2 size={13} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </CollapsibleSection>

      </div>
    </div>
  )
}
