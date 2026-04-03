export type OpportunityStatus = 'activa' | 'descartada';

export type EvidenceType = 'cita' | 'hecho' | 'observacion';

export type HypothesisStatus = 'to do' | 'en curso' | 'terminada';

export type ExperimentType = 'entrevista' | 'prototipo' | 'smoke_test' | 'prueba_usabilidad' | 'otro';

export type ExperimentStatus = 'to do' | 'en curso' | 'terminada';

/** Effort and impact are enums, NOT numeric 1-5 */
export type EffortImpact = 'bajo' | 'medio' | 'alto';

export interface Project {
  id: string;
  name: string;
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  outcome: string;
  status: OpportunityStatus;
  createdAt: string;
}

export interface Evidence {
  id: string;
  type: EvidenceType;
  content: string;
  source: string | null; // required if type === 'cita'
  createdAt: string;
}

export interface Experiment {
  id: string;
  hypothesisId: string;
  type: ExperimentType;
  description: string;
  successCriterion: string; // mandatory, defined before executing
  effort: EffortImpact;
  impact: EffortImpact;
  status: ExperimentStatus;
  result: string | null; // recorded when status becomes 'terminada'
  priorityScore: number; // SCORE[impact] / SCORE[effort], calculated
}

export interface Hypothesis {
  id: string;
  description: string; // the only field — no separate title
  status: HypothesisStatus;
  result: string | null; // recorded when status becomes 'terminada'
  experiments: Experiment[];
  createdAt: string;
}

export interface TopExperiment {
  experiment: Experiment;
  hypothesisTitle: string;
  priorityScore: number;
}

export interface OpportunityDetailProps {
  project: Project;
  opportunity: Opportunity;
  evidence: Evidence[];
  hypotheses: Hypothesis[];
  topExperiments: TopExperiment[];
  /** Save changes to the opportunity */
  onUpdateOpportunity?: (id: string, data: Partial<Opportunity>) => void;
  /** Add evidence */
  onAddEvidence?: (data: Omit<Evidence, 'id' | 'createdAt'>) => void;
  /** Delete evidence */
  onDeleteEvidence?: (id: string) => void;
  /** Add hypothesis */
  onAddHypothesis?: (data: Pick<Hypothesis, 'description'>) => void;
  /** Change hypothesis status — result required when marking terminada */
  onChangeHypothesisStatus?: (id: string, status: HypothesisStatus, result?: string) => void;
  /** Delete hypothesis */
  onDeleteHypothesis?: (id: string) => void;
  /** Add experiment — effort and impact are 'bajo' | 'medio' | 'alto' */
  onAddExperiment?: (hypothesisId: string, data: Omit<Experiment, 'id' | 'hypothesisId' | 'priorityScore' | 'result' | 'status'>) => void;
  /** Change experiment status — result required when marking terminada */
  onChangeExperimentStatus?: (id: string, status: ExperimentStatus, result?: string) => void;
  /** Navigate to AI Evaluation for this opportunity */
  onNavigateToAIEvaluation?: (opportunityId: string) => void;
  /** Navigate back to OST Tree */
  onNavigateBack?: () => void;
}
