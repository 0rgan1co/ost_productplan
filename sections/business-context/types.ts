export interface Project {
  id: string
  name: string
}

export interface ContextField {
  value: string
  updatedAt: string | null
}

export interface BusinessContext {
  northStar: ContextField      // Strategic north star / 12-month outcome
  targetSegment: ContextField  // Target user: jobs, pains, gains
  keyConstraints: ContextField // Technical, regulatory, business constraints
}

export interface BusinessContextProps {
  project: Project
  context: BusinessContext
  isSaving?: boolean
  onSaveField?: (field: keyof BusinessContext, value: string) => void
}
