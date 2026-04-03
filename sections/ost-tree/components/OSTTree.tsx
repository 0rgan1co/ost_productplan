// requires: lucide-react, motion/react (framer-motion v11+)
import { useState, useMemo } from 'react'
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Archive,
  List,
  Network,
  MoreHorizontal,
  FileText,
  Beaker,
  Lightbulb,
  CircleDot,
  CircleOff,
} from 'lucide-react'
import { LayoutGroup, motion } from 'motion/react'
import type { OSTTreeProps, Opportunity, OpportunityStatus } from '../types'
import { OpportunityPanel } from './OpportunityPanel'

// ── Rotating celebration texts ────────────────────────────────────────────────

const CELEBRATION_TEXTS = [
  "validamos que el onboarding era el cuello de botella 🎯",
  "el experimento de notificaciones redujo el churn 12% 📉",
  "descubrimos que los usuarios quieren control, no automatización 💡",
  "3 hipótesis falsadas = 1 dirección clara 🧭",
  "el equipo alineó su criterio de éxito en 20 minutos ✅",
  "evidencia cualitativa confirmó lo que los datos sugerían 🔍",
  "lanzamos el MVP con el experimento de menor esfuerzo 🚀",
]

// ── Simple text rotator (replace with your own animation library if needed) ───

function TextRotate({ texts, className }: { texts: string[]; className?: string }) {
  const [index, setIndex] = useState(0)
  useState(() => {
    const interval = setInterval(() => {
      setIndex(i => (i + 1) % texts.length)
    }, 3500)
    return () => clearInterval(interval)
  })
  return <span className={className}>{texts[index]}</span>
}

type ViewMode = 'list' | 'tree'

// ── Build children map ───────────────────────────────────────────────────────────────────────────

function buildChildrenMap(opportunities: Opportunity[]): Map<string | null, Opportunity[]> {
  const map = new Map<string | null, Opportunity[]>()
  for (const opp of opportunities) {
    const key = opp.parentId ?? null
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(opp)
  }
  return map
}

// ── Opportunity action menu ────────────────────────────────────────────────────────────────────

interface ActionMenuProps {
  opportunity: Opportunity
  onChangeStatus?: (id: string, status: OpportunityStatus) => void
  onArchive?: (id: string) => void
  onCreateChild?: (parentId: string) => void
}

function ActionMenu({ opportunity, onChangeStatus, onArchive, onCreateChild }: ActionMenuProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
        className="
          p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300
          hover:bg-slate-100 dark:hover:bg-slate-800
          opacity-0 group-hover:opacity-100 transition-opacity duration-100
        "
      >
        <MoreHorizontal size={14} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="
            absolute right-0 top-7 z-20 w-48
            bg-white dark:bg-slate-900
            border border-slate-200 dark:border-slate-700
            rounded-lg shadow-lg shadow-slate-200/60 dark:shadow-slate-950/60
            py-1 overflow-hidden
          ">
            <button
              onClick={(e) => {
                e.stopPropagation()
                onCreateChild?.(opportunity.id)
                setOpen(false)
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Plus size={13} className="text-slate-400" />
              Añadir oportunidad hija
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                const newStatus: OpportunityStatus = opportunity.status === 'activa' ? 'descartada' : 'activa'
                onChangeStatus?.(opportunity.id, newStatus)
                setOpen(false)
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {opportunity.status === 'activa'
                ? <><CircleOff size={13} className="text-slate-400" />Marcar como descartada</>
                : <><CircleDot size={13} className="text-slate-400" />Marcar como activa</>
              }
            </button>
            <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
            <button
              onClick={(e) => {
                e.stopPropagation()
                onArchive?.(opportunity.id)
                setOpen(false)
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <Archive size={13} />
              Archivar
            </button>
          </div>
        </>
      )}
    </div>
  )
}

// ── List view node ─────────────────────────────────────────────────────────────────────────────

interface TreeNodeProps {
  opportunity: Opportunity
  childrenMap: Map<string | null, Opportunity[]>
  expandedIds: Set<string>
  selectedId: string | null
  depth: number
  onToggleExpand: (id: string) => void
  onSelect: (id: string) => void
  onChangeStatus?: (id: string, status: OpportunityStatus) => void
  onArchive?: (id: string) => void
  onCreateChild?: (parentId: string) => void
}

function TreeNode({
  opportunity,
  childrenMap,
  expandedIds,
  selectedId,
  depth,
  onToggleExpand,
  onSelect,
  onChangeStatus,
  onArchive,
  onCreateChild,
}: TreeNodeProps) {
  const children = childrenMap.get(opportunity.id) ?? []
  const hasChildren = children.length > 0
  const isExpanded = expandedIds.has(opportunity.id)
  const isSelected = selectedId === opportunity.id
  const isDiscarded = opportunity.status === 'descartada'

  return (
    <div>
      <div
        className={`
          group flex items-center gap-1.5 px-3 py-2 cursor-pointer
          relative transition-colors duration-100
          ${isSelected
            ? 'bg-red-50 dark:bg-red-950/30'
            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}
        `}
        style={{ paddingLeft: `${12 + depth * 20}px` }}
        onClick={() => onSelect(opportunity.id)}
      >
        {/* Expand/collapse toggle */}
        <button
          className={`
            flex-shrink-0 w-5 h-5 flex items-center justify-center
            rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300
            hover:bg-slate-200 dark:hover:bg-slate-700
            transition-colors duration-100
            ${!hasChildren ? 'invisible' : ''}
          `}
          onClick={(e) => {
            e.stopPropagation()
            if (hasChildren) onToggleExpand(opportunity.id)
          }}
        >
          {isExpanded
            ? <ChevronDown size={13} />
            : <ChevronRight size={13} />}
        </button>

        {/* Title */}
        <span className={`
          flex-1 text-sm leading-snug truncate
          ${isDiscarded
            ? 'text-slate-400 dark:text-slate-600 line-through'
            : isSelected
              ? 'text-slate-900 dark:text-slate-100 font-medium'
              : 'text-slate-700 dark:text-slate-300'}
        `}>
          {opportunity.title}
        </span>

        {/* Status indicator */}
        <span className={`
          flex-shrink-0 w-1.5 h-1.5 rounded-full
          ${opportunity.status === 'activa'
            ? 'bg-red-400'
            : 'bg-slate-300 dark:bg-slate-600'}
        `} />

        {/* Counters */}
        <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500 flex-shrink-0">
          {opportunity.evidenceCount > 0 && (
            <span className="flex items-center gap-0.5">
              <FileText size={10} />
              {opportunity.evidenceCount}
            </span>
          )}
          {opportunity.hypothesisCount > 0 && (
            <span className="flex items-center gap-0.5">
              <Lightbulb size={10} />
              {opportunity.activeHypothesisCount}/{opportunity.hypothesisCount}
            </span>
          )}
          {opportunity.experimentCount > 0 && (
            <span className="flex items-center gap-0.5">
              <Beaker size={10} />
              {opportunity.experimentCount}
            </span>
          )}
        </div>

        {/* Action menu */}
        <ActionMenu
          opportunity={opportunity}
          onChangeStatus={onChangeStatus}
          onArchive={onArchive}
          onCreateChild={onCreateChild}
        />
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="relative">
          <div
            className="absolute left-0 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700"
            style={{ left: `${20 + depth * 20}px` }}
          />
          {children.map((child) => (
            <TreeNode
              key={child.id}
              opportunity={child}
              childrenMap={childrenMap}
              expandedIds={expandedIds}
              selectedId={selectedId}
              depth={depth + 1}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
              onChangeStatus={onChangeStatus}
              onArchive={onArchive}
              onCreateChild={onCreateChild}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Tree view node (visual card) ──────────────────────────────────────────────────────────────

interface TreeCardProps {
  opportunity: Opportunity
  childrenMap: Map<string | null, Opportunity[]>
  selectedId: string | null
  onSelect: (id: string) => void
}

function TreeCard({ opportunity, childrenMap, selectedId, onSelect }: TreeCardProps) {
  const children = childrenMap.get(opportunity.id) ?? []
  const isSelected = selectedId === opportunity.id
  const isDiscarded = opportunity.status === 'descartada'

  return (
    <div className="flex flex-col items-center">
      {/* Card */}
      <div
        onClick={() => onSelect(opportunity.id)}
        className={`
          w-52 p-3 rounded-lg border cursor-pointer
          transition-all duration-150 group
          ${isSelected
            ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/30 shadow-sm shadow-red-100 dark:shadow-red-950'
            : isDiscarded
              ? 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-50'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm'}
        `}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className={`text-xs font-medium leading-snug line-clamp-2 flex-1 ${isDiscarded ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
            {opportunity.title}
          </p>
          <span className={`
            flex-shrink-0 w-1.5 h-1.5 rounded-full mt-1
            ${opportunity.status === 'activa' ? 'bg-red-400' : 'bg-slate-300 dark:bg-slate-600'}
          `} />
        </div>
        <div className="flex items-center gap-2.5 text-[10px] text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-0.5">
            <FileText size={9} />{opportunity.evidenceCount}
          </span>
          <span className="flex items-center gap-0.5">
            <Lightbulb size={9} />{opportunity.hypothesisCount}
          </span>
          <span className="flex items-center gap-0.5">
            <Beaker size={9} />{opportunity.experimentCount}
          </span>
        </div>
      </div>

      {/* Children connector */}
      {children.length > 0 && (
        <div className="flex flex-col items-center mt-0">
          <div className="w-px h-5 bg-slate-200 dark:bg-slate-700" />
          {children.length > 1 && (
            <div
              className="h-px bg-slate-200 dark:bg-slate-700"
              style={{ width: `${children.length * 224}px` }}
            />
          )}
          <div className="flex gap-4 mt-0">
            {children.map((child) => (
              <div key={child.id} className="flex flex-col items-center">
                <div className="w-px h-5 bg-slate-200 dark:bg-slate-700" />
                <TreeCard
                  opportunity={child}
                  childrenMap={childrenMap}
                  selectedId={selectedId}
                  onSelect={onSelect}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────────────────────

export function OSTTree({
  project,
  opportunities,
  recentEvidence,
  hypothesesSummary,
  onViewModeChange,
  onToggleExpand,
  onSelectOpportunity,
  onCreateOpportunity,
  onChangeStatus,
  onArchiveOpportunity,
  onNavigateToDetail,
}: OSTTreeProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(opportunities.filter((o) => o.isExpanded).map((o) => o.id))
  )

  const childrenMap = useMemo(() => buildChildrenMap(opportunities), [opportunities])
  const rootOpportunities = childrenMap.get(null) ?? []
  const selectedOpportunity = selectedId ? opportunities.find((o) => o.id === selectedId) ?? null : null

  function handleToggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    onToggleExpand?.(id)
  }

  function handleSelect(id: string) {
    setSelectedId((prev) => (prev === id ? null : id))
    onSelectOpportunity?.(id)
  }

  function handleViewMode(mode: ViewMode) {
    setViewMode(mode)
    onViewModeChange?.(mode)
  }

  return (
    <div className="flex h-full bg-white dark:bg-slate-950 font-sans">
      {/* ── Tree area ──────────────────────────────────── */}
      <div className="flex flex-col min-w-0 overflow-hidden w-full">

        {/* Toolbar */}
        <div className="flex items-center justify-between px-3 sm:px-4 h-12 border-b border-slate-200 dark:border-slate-800 flex-shrink-0 bg-white dark:bg-slate-950 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {project.name}
            </h1>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700 flex-shrink-0">·</span>
            <span className="hidden sm:inline text-xs text-slate-400 flex-shrink-0 whitespace-nowrap">
              {opportunities.filter(o => !o.isArchived).length} oportunidades
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* View mode toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
              <button
                onClick={() => handleViewMode('list')}
                className={`
                  flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium
                  transition-all duration-150
                  ${viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}
                `}
              >
                <List size={12} />
                <span className="hidden sm:inline">Lista</span>
              </button>
              <button
                onClick={() => handleViewMode('tree')}
                className={`
                  flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium
                  transition-all duration-150
                  ${viewMode === 'tree'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}
                `}
              >
                <Network size={12} />
                <span className="hidden sm:inline">Árbol</span>
              </button>
            </div>

            {/* Create button */}
            <button
              onClick={() => onCreateOpportunity?.(null)}
              className="
                flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5
                bg-red-500 hover:bg-red-600
                text-white text-xs font-medium
                rounded-lg transition-colors duration-150
              "
            >
              <Plus size={13} />
              <span>Nueva</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {/* ── List view ── */}
          {viewMode === 'list' && (
            <div className="py-1">
              {rootOpportunities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                    <Network size={18} className="text-slate-400" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">
                    Sin oportunidades
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
                    Empieza añadiendo la primera oportunidad al árbol
                  </p>
                  <button
                    onClick={() => onCreateOpportunity?.(null)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-lg transition-colors"
                  >
                    <Plus size={13} />
                    Crear primera oportunidad
                  </button>
                </div>
              ) : (
                rootOpportunities.map((opp) => (
                  <TreeNode
                    key={opp.id}
                    opportunity={opp}
                    childrenMap={childrenMap}
                    expandedIds={expandedIds}
                    selectedId={selectedId}
                    depth={0}
                    onToggleExpand={handleToggleExpand}
                    onSelect={handleSelect}
                    onChangeStatus={onChangeStatus}
                    onArchive={onArchiveOpportunity}
                    onCreateChild={(parentId) => onCreateOpportunity?.(parentId)}
                  />
                ))
              )}
            </div>
          )}

          {/* ── Tree view ── */}
          {viewMode === 'tree' && (
            <div className="p-8 overflow-auto min-h-full">
              <div className="flex gap-12 items-start">
                {rootOpportunities.map((opp) => (
                  <TreeCard
                    key={opp.id}
                    opportunity={opp}
                    childrenMap={childrenMap}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
              {rootOpportunities.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <p className="text-sm text-slate-400">Sin oportunidades aún</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Bottom celebration bar ── */}
        <div className="flex-shrink-0 border-t border-slate-100 dark:border-slate-800 px-4 py-3 bg-white dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider whitespace-nowrap flex-shrink-0">
              Celebración & Aprendizaje
            </span>
            <LayoutGroup>
              <motion.div className="flex items-center gap-1.5 overflow-hidden min-w-0" layout>
                <motion.span
                  className="text-xs text-slate-400 dark:text-slate-500 flex-shrink-0"
                  layout
                >
                  Esta semana{" "}
                </motion.span>
                <TextRotate
                  texts={CELEBRATION_TEXTS}
                  className="text-xs font-medium text-slate-700 dark:text-slate-200 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded-md"
                />
              </motion.div>
            </LayoutGroup>
          </div>
        </div>
      </div>

      {/* ── Side panel ── */}
      {selectedOpportunity && (
        <>
          {/* Mobile backdrop */}
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSelectedId(null)}
          />
          {/* Panel */}
          <div className="fixed inset-y-0 right-0 z-40 w-full max-w-sm lg:static lg:w-[360px] lg:z-auto flex-shrink-0 border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-200">
            <OpportunityPanel
              opportunity={selectedOpportunity}
              recentEvidence={recentEvidence[selectedOpportunity.id] ?? []}
              hypotheses={hypothesesSummary[selectedOpportunity.id] ?? []}
              onClose={() => setSelectedId(null)}
              onNavigateToDetail={onNavigateToDetail}
            />
          </div>
        </>
      )}
    </div>
  )
}
