import { useState, useEffect } from 'react'
import { X, ExternalLink, FileText, Beaker, Lightbulb, Quote, Eye, CheckCircle2, Pencil, Check } from 'lucide-react'
import type { Opportunity, Evidence, HypothesisSummary } from '../types'

interface OpportunityPanelProps {
  opportunity: Opportunity
  recentEvidence: Evidence[]
  hypotheses: HypothesisSummary[]
  onClose?: () => void
  onNavigateToDetail?: (id: string) => void
  onSave?: (id: string, title: string, description: string) => void
}

const EVIDENCE_ICONS = {
  cita: Quote,
  hecho: CheckCircle2,
  observacion: Eye,
}

const HYPOTHESIS_STATUS_STYLES: Record<string, string> = {
  'to do':    'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
  'en curso': 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400',
  'terminada':'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 line-through',
}

export function OpportunityPanel({
  opportunity,
  recentEvidence,
  hypotheses,
  onClose,
  onNavigateToDetail,
  onSave,
}: OpportunityPanelProps) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(opportunity.title)
  const [description, setDescription] = useState(opportunity.description)

  useEffect(() => {
    setTitle(opportunity.title)
    setDescription(opportunity.description)
    setEditing(false)
  }, [opportunity.id])

  function handleSave() {
    onSave?.(opportunity.id, title, description)
    setEditing(false)
  }

  function handleCancel() {
    setTitle(opportunity.title)
    setDescription(opportunity.description)
    setEditing(false)
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <span className={`
            inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
            ${opportunity.status === 'activa'
              ? 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400'
              : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'}
          `}>
            <span className={`mr-1.5 w-1.5 h-1.5 rounded-full inline-block ${
              opportunity.status === 'activa' ? 'bg-red-500' : 'bg-slate-300'
            }`} />
            {opportunity.status.charAt(0).toUpperCase() + opportunity.status.slice(1)}
          </span>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <Pencil size={11} />
              Editar
            </button>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">

        {/* Title & description */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          {editing ? (
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block mb-1.5">Título</label>
                <input
                  autoFocus
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full text-sm font-semibold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block mb-1.5">Descripción</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className="w-full text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  <Check size={12} /> Guardar
                </button>
                <button
                  onClick={handleCancel}
                  className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug mb-2">{title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
            </>
          )}
        </div>

        {/* Counters */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Resumen</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: FileText, value: opportunity.evidenceCount, label: 'Evidencia' },
              { icon: Lightbulb, value: opportunity.activeHypothesisCount, total: opportunity.hypothesisCount, label: 'Hipótesis' },
              { icon: Beaker, value: opportunity.activeExperimentCount, total: opportunity.experimentCount, label: 'Exp.' },
            ].map(({ icon: Icon, value, total, label }) => (
              <div key={label} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-center">
                <div className="flex items-center justify-center mb-1"><Icon size={13} className="text-slate-400" /></div>
                <p className="text-xl font-bold text-slate-700 dark:text-slate-200 leading-none">
                  {value}
                  {total !== undefined && <span className="text-xs text-slate-400 font-normal">/{total}</span>}
                </p>
                <p className="text-[10px] text-slate-400 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Hypotheses */}
        {hypotheses.length > 0 && (
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">Hipótesis</p>
            <ul className="space-y-2">
              {hypotheses.map(hyp => (
                <li key={hyp.id} className="flex items-center gap-2">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${HYPOTHESIS_STATUS_STYLES[hyp.status] ?? HYPOTHESIS_STATUS_STYLES['to do']}`}>
                    {hyp.status}
                  </span>
                  <span className={`text-xs text-slate-600 dark:text-slate-300 leading-snug ${hyp.status === 'terminada' ? 'text-slate-400 line-through' : ''}`}>
                    {hyp.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recent evidence */}
        {recentEvidence.length > 0 && (
          <div className="px-5 py-4">
            <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">Evidencia reciente</p>
            <ul className="space-y-3">
              {recentEvidence.slice(0, 3).map(ev => {
                const Icon = EVIDENCE_ICONS[ev.type]
                return (
                  <li key={ev.id} className="flex gap-2.5">
                    <div className="flex-shrink-0 mt-0.5"><Icon size={12} className="text-slate-400" /></div>
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ev.content}</p>
                      {ev.source && <p className="text-[10px] text-slate-400 mt-0.5">{ev.source}</p>}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {opportunity.evidenceCount === 0 && hypotheses.length === 0 && (
          <div className="px-5 py-8 text-center">
            <p className="text-xs text-slate-400 dark:text-slate-500">Sin evidencia ni hipótesis aún.</p>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
        <button
          onClick={() => onNavigateToDetail?.(opportunity.id)}
          className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors duration-150"
        >
          Ver detalle completo
          <ExternalLink size={14} />
        </button>
      </div>
    </div>
  )
}
