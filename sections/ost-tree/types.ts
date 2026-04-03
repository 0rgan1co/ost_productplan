export type OpportunityStatus = 'activa' | 'descartada';

export type EvidenceType = 'cita' | 'hecho' | 'observacion';

export type HypothesisStatus = 'to do' | 'en curso' | 'terminada';

export interface Opportunity {
  id: string;
  parentId: string | null;
  title: string;
  description: string;
  status: OpportunityStatus;
  isArchived: boolean;
  isExpanded: boolean;
  evidenceCount: number;
  hypothesisCount: number;
  activeHypothesisCount: number;
  experimentCount: number;
  activeExperimentCount: number;
  createdAt: string;
}

export interface Evidence {
  id: string;
  type: EvidenceType;
  content: string;
  source: string;
}

export interface HypothesisSummary {
  id: string;
  title: string;
  status: HypothesisStatus;
}

export interface Project {
  id: string;
  name: string;
}

export interface OSTTreeProps {
  project: Project;
  opportunities: Opportunity[];
  recentEvidence: Record<string, Evidence[]>;
  hypothesesSummary: Record<string, HypothesisSummary[]>;
  /** Callback when the user changes the view mode between list and visual tree */
  onViewModeChange?: (mode: 'list' | 'tree') => void;
  /** Callback when the user expands or collapses a node */
  onToggleExpand?: (opportunityId: string) => void;
  /** Callback when the user selects an opportunity to open the side panel */
  onSelectOpportunity?: (opportunityId: string) => void;
  /** Callback when the user creates a new opportunity */
  onCreateOpportunity?: (parentId: string | null) => void;
  /** Callback when the user changes the status of an opportunity */
  onChangeStatus?: (opportunityId: string, status: OpportunityStatus) => void;
  /** Callback when the user archives an opportunity */
  onArchiveOpportunity?: (opportunityId: string) => void;
  /** Callback when the user clicks "Ver detalle completo" in the side panel */
  onNavigateToDetail?: (opportunityId: string) => void;
}
