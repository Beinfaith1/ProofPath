import { Milestone, ProjectStatus } from '@/types/project';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateProgress(raised: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((raised / target) * 100));
}

export function getCompletedMilestonesCount(milestones: Milestone[]): number {
  return milestones.filter((m) => m.status === 'Completed').length;
}

export function deriveProjectStatus(
  raised: number,
  target: number,
  currentStatus: ProjectStatus
): ProjectStatus {
  const progress = calculateProgress(raised, target);
  if (progress >= 100) return 'Completed';
  if (progress >= 80) return 'Near Goal';
  return currentStatus === 'Completed' ? 'Completed' : 'Active';
}
