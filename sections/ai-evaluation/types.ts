export interface Project { id: string; name: string }

export interface Opportunity {
  id: string
  title: string
  status: 'activa' | 'descartada'
}

export interface EvaluationSection {
  title: string
  content: string
}

export interface AIEvaluation {
  id: string
  opportunityId: string
  createdAt: string
  model: string // e.g. 'claude-sonnet-4-6'
  sections: EvaluationSection[] // Fortalezas, Brechas, Recomendaciones, Experimentos sugeridos
  rawText: string
}

export type MessageRole = 'user' | 'assistant'

export interface ConversationMessage {
  id: string
  role: MessageRole
  content: string
  hasSuggestion?: boolean
  suggestionSummary?: string
  createdAt: string
}

export interface AIEvaluationProps {
  project: Project
  opportunity: Opportunity
  evaluations: AIEvaluation[]
  conversation: ConversationMessage[]
  isEvaluating?: boolean
  isSendingMessage?: boolean
  onEvaluate?: (opportunityId: string) => void
  onSendMessage?: (message: string) => void
  onApplySuggestion?: (messageId: string) => void
  onNavigateBack?: () => void
}
