import { useState, useRef, useEffect } from 'react'
import {
  ArrowLeft, Sparkles, ChevronDown, Send,
  Zap, User, Bot, CheckCheck, MessageSquare,
  TrendingUp, AlertCircle, Lightbulb, FlaskConical
} from 'lucide-react'
import type { AIEvaluationProps, ConversationMessage, EvaluationSection } from '../types'

// ── Section icon map ──────────────────────────────────────────────────────────

const SECTION_ICONS: Record<string, typeof TrendingUp> = {
  'Fortalezas': TrendingUp,
  'Brechas': AlertCircle,
  'Recomendaciones': Lightbulb,
  'Experimentos sugeridos': FlaskConical,
}

// ── Analysis section (collapsible) ───────────────────────────────────────────

function AnalysisSection({ section, index }: { section: EvaluationSection; index: number }) {
  const [open, setOpen] = useState(false)
  const Icon = SECTION_ICONS[section.title] ?? Sparkles

  const accentColor = [
    'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40',
    'text-amber-500 bg-amber-50 dark:bg-amber-950/40',
    'text-blue-500 bg-blue-50 dark:bg-blue-950/40',
    'text-rose-500 bg-rose-50 dark:bg-rose-950/40',
  ][index % 4]

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(p => !p)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left"
      >
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${accentColor}`}>
          <Icon size={13} />
        </div>
        <span className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">{section.title}</span>
        <ChevronDown
          size={13}
          className={`text-slate-400 transition-transform duration-200 flex-shrink-0 ${open ? 'rotate-0' : '-rotate-90'}`}
        />
      </button>
      <div className={`grid transition-all duration-200 ease-in-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="px-4 pb-4 pt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line border-t border-slate-100 dark:border-slate-800">
            {section.content}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Chat message ──────────────────────────────────────────────────────────────

function ChatMessage({ message, onApply }: { message: ConversationMessage; onApply?: (id: string) => void }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5 ${
        isUser ? 'bg-slate-200 dark:bg-slate-700' : 'bg-red-500'
      }`}>
        {isUser
          ? <User size={11} className="text-slate-500 dark:text-slate-300" />
          : <Bot size={11} className="text-white" />
        }
      </div>

      <div className={`flex-1 min-w-0 space-y-1.5 ${isUser ? 'items-end flex flex-col' : ''}`}>
        <div className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
          isUser
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-tr-sm max-w-[88%]'
            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 rounded-tl-sm'
        }`}>
          {message.content}
        </div>

        {message.hasSuggestion && message.suggestionSummary && (
          <button
            onClick={() => onApply?.(message.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl text-xs text-red-600 dark:text-red-400 font-medium hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors"
          >
            <CheckCheck size={12} />
            Aplicar: {message.suggestionSummary}
          </button>
        )}

        <p className="text-[10px] text-slate-400 font-['IBM_Plex_Mono'] px-1">
          {new Date(message.createdAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export function AIEvaluation({
  opportunity,
  evaluations,
  conversation,
  isEvaluating = false,
  isSendingMessage = false,
  onEvaluate,
  onSendMessage,
  onApplySuggestion,
  onNavigateBack,
}: AIEvaluationProps) {
  const [message, setMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const latestEval = evaluations[0] ?? null

  const hasUnreadSuggestion =
    conversation.length > 0 && conversation[conversation.length - 1].role === 'assistant'

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation])

  function handleSend() {
    if (!message.trim() || isSendingMessage) return
    onSendMessage?.(message.trim())
    setMessage('')
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 font-sans">

      {/* ── Header ── */}
      <div className="flex-shrink-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-0">
            <button
              onClick={onNavigateBack}
              className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors flex items-center gap-1 flex-shrink-0"
            >
              <ArrowLeft size={13} />
              <span className="hidden sm:inline truncate max-w-[160px]">{opportunity.title}</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="text-slate-600 dark:text-slate-300 font-medium">Evaluación IA</span>
          </div>

          <button
            onClick={() => onEvaluate?.(opportunity.id)}
            disabled={isEvaluating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm shadow-red-200 dark:shadow-none"
          >
            {isEvaluating ? (
              <><Zap size={13} className="animate-pulse" /><span>Evaluando…</span></>
            ) : (
              <><Sparkles size={13} /><span className="hidden sm:inline">Nueva evaluación</span><span className="sm:hidden">Evaluar</span></>
            )}
          </button>
        </div>
      </div>

      {/* ── Two-column body ── */}
      <div className="flex-1 overflow-y-auto lg:overflow-hidden max-w-6xl mx-auto w-full px-4 sm:px-6 py-4">
        <div className="min-h-full lg:h-full flex flex-col lg:flex-row gap-4">

          {/* ── LEFT: Analysis panel ── */}
          <div className="lg:w-[42%] flex-shrink-0 flex flex-col gap-3 lg:overflow-y-auto lg:pr-1">

            {latestEval ? (
              <>
                {/* Panel header */}
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Sparkles size={13} className="text-red-400" />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Análisis Claude</span>
                    <span className="text-[10px] text-slate-400 font-['IBM_Plex_Mono']">
                      {new Date(latestEval.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>

                  {hasUnreadSuggestion && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      <MessageSquare size={11} className="text-red-500 dark:text-red-400" />
                      <span className="text-[10px] text-red-600 dark:text-red-400 font-medium">Sugerencia lista</span>
                    </div>
                  )}
                </div>

                {/* Collapsible sections */}
                <div className="space-y-2">
                  {latestEval.sections.map((s, i) => (
                    <AnalysisSection key={i} section={s} index={i} />
                  ))}
                </div>

                {evaluations.length > 1 && (
                  <p className="text-[10px] text-slate-400 font-['IBM_Plex_Mono'] text-center px-1">
                    {evaluations.length} evaluaciones en historial
                  </p>
                )}
              </>
            ) : (
              /* Empty state */
              <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center mx-auto mb-4">
                  <Sparkles size={22} className="text-red-400" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Sin evaluaciones todavía</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mb-5 max-w-xs leading-relaxed">
                  Haz clic en "Nueva evaluación" para que Claude analice esta oportunidad con toda su evidencia e hipótesis.
                </p>
                <button
                  onClick={() => onEvaluate?.(opportunity.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  <Sparkles size={14} /> Evaluar ahora
                </button>
              </div>
            )}
          </div>

          {/* ── RIGHT: Chat panel ── */}
          <div className="flex-1 min-w-0 min-h-[420px] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">

            {/* Chat header */}
            <div className="flex-shrink-0 px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                <Bot size={12} className="text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Refinar con Claude</p>
                <p className="text-[10px] text-slate-400 font-['IBM_Plex_Mono']">Mejora hipótesis y experimentos</p>
              </div>
              {conversation.length > 0 && (
                <span className="ml-auto text-[10px] font-['IBM_Plex_Mono'] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                  {conversation.length} mensajes
                </span>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {conversation.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                    <MessageSquare size={18} className="text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {latestEval ? 'Pregunta sobre el análisis' : 'Evalúa primero'}
                  </p>
                  <p className="text-xs text-slate-400 max-w-[220px] leading-relaxed">
                    {latestEval
                      ? 'Pide cambios concretos a hipótesis, experimentos o prioridades.'
                      : 'Una vez que tengas una evaluación, podrás chatear con Claude para refinarla.'
                    }
                  </p>
                </div>
              ) : (
                conversation.map(msg => (
                  <ChatMessage key={msg.id} message={msg} onApply={onApplySuggestion} />
                ))
              )}

              {isSendingMessage && (
                <div className="flex gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot size={11} className="text-white" />
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1 items-center">
                      {[0, 1, 2].map(i => (
                        <span
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 animate-bounce"
                          style={{ animationDelay: `${i * 150}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 border-t border-slate-100 dark:border-slate-800 px-4 py-3">
              <div className="flex items-end gap-2">
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
                  }}
                  placeholder="Pide un cambio concreto: ajusta hipótesis, propón experimento…"
                  rows={2}
                  className="flex-1 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-300 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent resize-none leading-relaxed"
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim() || isSendingMessage}
                  className="flex-shrink-0 w-9 h-9 flex items-center justify-center bg-red-500 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
                >
                  <Send size={14} />
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 font-['IBM_Plex_Mono']">
                Enter para enviar · Shift+Enter nueva línea
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
