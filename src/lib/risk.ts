import { Project, RiskAssessment, RiskLevel } from '@/types/project';

export interface PlatformStats {
  totalProjects: number;
  totalFunding: number;
  totalReportedSpent: number;
  projectsCompleted: number;
  projectsInProgress: number;
  milestonesCompleted: number;
  totalMilestones: number;
  evidenceSubmitted: number;
  projectsRequiringReview: number;
}

export function calculateProjectRisk(project: Project): RiskAssessment {
  if (!project.milestones.length && project.targetAmount <= 0) {
    return {
      level: 'INSUFFICIENT DATA',
      factors: ['No milestones or budget targets have been defined yet.'],
      explanation:
        'At least one milestone and a positive budget target are required to evaluate transparency risk.',
      recommendedActions: ['Add a milestone schedule and itemized budget breakdown.'],
    };
  }

  const factors: string[] = [];
  let score = 0;

  // 1. Reported spending exceeding total project budget
  if (project.targetAmount > 0 && project.reportedSpent > project.targetAmount) {
    const overage = project.reportedSpent - project.targetAmount;
    factors.push(
      `Reported spending ($${project.reportedSpent.toLocaleString()}) exceeds total target budget by $${overage.toLocaleString()}.`
    );
    score += 3;
  }

  // 2. Category spending exceeding category allocation
  const overBudgetCategories = project.budgetBreakdown.filter((cat) => {
    const allocated = (project.targetAmount * cat.percentage) / 100;
    return allocated > 0 && cat.spentAmount > allocated;
  });
  if (overBudgetCategories.length > 0) {
    factors.push(
      `${overBudgetCategories.length} budget ${overBudgetCategories.length === 1 ? 'category exceeds' : 'categories exceed'} planned allocation (${overBudgetCategories.map((c) => c.category).join(', ')}).`
    );
    score += 2;
  }

  // 3. Delayed milestones
  const delayedMilestones = project.milestones.filter((m) => m.status === 'Delayed');
  if (delayedMilestones.length > 0) {
    factors.push(
      `${delayedMilestones.length} ${delayedMilestones.length === 1 ? 'milestone is' : 'milestones are'} marked Delayed.`
    );
    score += 2;
  }

  // 4. Milestones needing review or completed without linked evidence
  const needsReviewMilestones = project.milestones.filter(
    (m) => m.status === 'Needs Review'
  );
  if (needsReviewMilestones.length > 0) {
    factors.push(
      `${needsReviewMilestones.length} ${needsReviewMilestones.length === 1 ? 'milestone awaits' : 'milestones await'} evidence review.`
    );
    score += 1;
  }

  const completedWithoutEvidence = project.milestones.filter(
    (m) =>
      m.status === 'Completed' &&
      !project.evidence.some((ev) => ev.milestoneId === m.id)
  );
  if (completedWithoutEvidence.length > 0) {
    factors.push(
      `${completedWithoutEvidence.length} completed ${completedWithoutEvidence.length === 1 ? 'milestone has' : 'milestones have'} no uploaded evidence item.`
    );
    score += 1;
  }

  // 5. Unresolved evidence discrepancies
  const discrepancies = project.evidence.filter(
    (ev) =>
      ev.reviewStatus === 'Needs clarification' ||
      ev.aiAnalysis.inconsistencies.length > 0
  );
  if (discrepancies.length > 0) {
    factors.push(
      `${discrepancies.length} evidence ${discrepancies.length === 1 ? 'item has' : 'items have'} unresolved discrepancies or clarification flags.`
    );
    score += 2;
  }

  // 6. Missing project updates
  if (project.updates.length === 0) {
    factors.push('No organizer progress updates have been posted yet.');
    score += 1;
  }

  let level: RiskLevel = 'LOW';
  if (score >= 4) {
    level = 'HIGH';
  } else if (score >= 2) {
    level = 'MODERATE';
  }

  const explanation =
    level === 'LOW'
      ? 'Milestones, reported spending, and submitted evidence align with the project plan. No major review flags detected.'
      : level === 'MODERATE'
        ? 'Some milestones or evidence items require follow-up or clarification. This indicates a need for routine review, not wrongdoing.'
        : 'Multiple budget, timeline, or evidence gaps require further review by organizers or reviewers before additional disbursement.';

  const recommendedActions: string[] = [];
  if (discrepancies.length > 0) {
    recommendedActions.push('Request itemized clarification on flagged evidence receipts.');
  }
  if (completedWithoutEvidence.length > 0) {
    recommendedActions.push('Upload supporting receipts or field photos for completed milestones.');
  }
  if (delayedMilestones.length > 0) {
    recommendedActions.push('Publish a revised target date and reason for delayed milestones.');
  }
  if (overBudgetCategories.length > 0 || project.reportedSpent > project.targetAmount) {
    recommendedActions.push('Document any budget reallocation or scope change.');
  }
  if (recommendedActions.length === 0) {
    recommendedActions.push('Continue logging milestone evidence as upcoming phases complete.');
  }

  return {
    level,
    factors: factors.length > 0 ? factors : ['All active milestones and budgets are within expected parameters.'],
    explanation,
    recommendedActions,
  };
}

export function calculatePlatformStats(projects: Project[]): PlatformStats {
  const totalProjects = projects.length;
  const totalFunding = projects.reduce((sum, p) => sum + p.raisedAmount, 0);
  const totalReportedSpent = projects.reduce((sum, p) => sum + p.reportedSpent, 0);
  const projectsCompleted = projects.filter((p) => p.status === 'Completed').length;
  const projectsInProgress = totalProjects - projectsCompleted;
  const milestonesCompleted = projects.reduce(
    (sum, p) => sum + p.milestones.filter((m) => m.status === 'Completed').length,
    0
  );
  const totalMilestones = projects.reduce((sum, p) => sum + p.milestones.length, 0);
  const evidenceSubmitted = projects.reduce((sum, p) => sum + p.evidence.length, 0);
  const projectsRequiringReview = projects.filter((p) => {
    const risk = calculateProjectRisk(p);
    return risk.level === 'HIGH' || risk.level === 'MODERATE';
  }).length;

  return {
    totalProjects,
    totalFunding,
    totalReportedSpent,
    projectsCompleted,
    projectsInProgress,
    milestonesCompleted,
    totalMilestones,
    evidenceSubmitted,
    projectsRequiringReview,
  };
}

export function sanitizeImageSrc(url: string, fallback = '/images/project-water.jpg'): string {
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/images/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

