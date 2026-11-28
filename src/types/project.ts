export type ProjectCategory =
  | 'Education'
  | 'Water & Sanitation'
  | 'Healthcare'
  | 'Agriculture'
  | 'Energy'
  | 'Community Development';

export type ProjectStatus = 'Active' | 'Near Goal' | 'Completed';

export type MilestoneStatus =
  | 'Planned'
  | 'In Progress'
  | 'Completed'
  | 'Delayed'
  | 'Needs Review';

export type EvidenceType = 'Receipt' | 'Progress photo' | 'Project update';

export type EvidenceReviewStatus =
  | 'Verified'
  | 'Submitted for review'
  | 'Needs clarification';

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'INSUFFICIENT DATA';

export interface RiskAssessment {
  level: RiskLevel;
  factors: string[];
  explanation: string;
  recommendedActions: string[];
}

export interface BudgetAllocation {
  category: string;
  percentage: number;
  spentAmount: number;
  color: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  plannedDate: string;
  progress: number;
  budgetAllocation: number;
  status: MilestoneStatus;
  completionDate?: string;
  evidenceStatus: string;
  latestUpdate?: string;
}

export interface AIReviewAnalysis {
  receiptTotal?: number;
  milestoneBudget: number;
  differenceLabel: string;
  extractedFields: { label: string; value: string }[];
  inconsistencies: string[];
  summary: string;
  authenticityNote: string;
}

export interface EvidenceItem {
  id: string;
  milestoneId: string;
  milestoneName: string;
  title: string;
  type: EvidenceType;
  uploadDate: string;
  reviewStatus: EvidenceReviewStatus;
  summary: string;
  aiAnalysis: AIReviewAnalysis;
}

export interface ProjectUpdate {
  id: string;
  date: string;
  author: string;
  title: string;
  content: string;
}

export interface ProjectStory {
  problem: string;
  solution: string;
  beneficiaries: string;
  expectedImpact: string;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  location: string;
  organizer: string;
  status: ProjectStatus;
  coverImage: string;
  shortDescription: string;
  targetAmount: number;
  raisedAmount: number;
  reportedSpent: number;
  supporterCount: number;
  createdAt: string;
  featured?: boolean;
  story: ProjectStory;
  budgetBreakdown: BudgetAllocation[];
  milestones: Milestone[];
  evidence: EvidenceItem[];
  updates: ProjectUpdate[];
}

export interface ContributionRecord {
  id: string;
  projectId: string;
  projectTitle: string;
  amount: number;
  paymentMethod: string;
  date: string;
  isDemo: true;
}

export interface ActivityItem {
  id: string;
  type: 'contribution' | 'milestone' | 'evidence' | 'status' | 'ai_review' | 'discrepancy';
  projectId: string;
  projectTitle: string;
  title: string;
  description: string;
  timestamp: string;
  origin: 'demo_interaction' | 'seed_data';
}

export interface EvidenceAnalysisDocument {
  vendor: string;
  documentNumber: string;
  date: string;
  currency: string;
  totalAmount: number | null;
  tax: number | null;
  category: string;
  description: string;
  documentType: string;
  readability: 'clear' | 'partially_readable' | 'poor';
  readabilityIssues: string[];
}

export interface EvidenceAnalysisAssessment {
  status: 'consistent' | 'needs_review' | 'insufficient_information';
  summary: string;
  budgetDifference: number | null;
  budgetExceeded: boolean;
  categoryConsistency: string;
  projectRelevance: string;
  potentialDuplicate: string;
  concerns: string[];
  missingInformation: string[];
  recommendedQuestions: string[];
  recommendations: string[];
}

export interface EvidenceAnalysisResponse {
  document: EvidenceAnalysisDocument;
  assessment: EvidenceAnalysisAssessment;
  disclaimer: string;
  mode: 'live_ai' | 'demo_simulated';
  modelUsed?: string;
}

export interface ProjectTransparencyReportData {
  projectOverview: string;
  progressSummary: string;
  financialOverview: string;
  evidenceCompleteness: string;
  potentialConcerns: string[];
  unansweredQuestions: string[];
  recommendedNextSteps: string[];
  disclaimer: string;
  modelUsed?: string;
}
