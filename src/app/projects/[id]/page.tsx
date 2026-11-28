'use client';

import React, { Suspense, use, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useProofPath } from '@/context/ProofPathContext';
import {
  calculateProgress,
  formatCurrency,
  getCompletedMilestonesCount,
} from '@/lib/format';
import { calculateProjectRisk } from '@/lib/risk';
import { AIEvidenceReviewer } from '@/components/AIEvidenceReviewer';
import { LiveEvidenceAnalyzer } from '@/components/LiveEvidenceAnalyzer';
import { ProjectTransparencyReport } from '@/components/ProjectTransparencyReport';
import { RiskBadge } from '@/components/RiskBadge';
import { MilestoneStatus } from '@/types/project';

const MILESTONE_STATUSES: MilestoneStatus[] = [
  'Planned',
  'In Progress',
  'Needs Review',
  'Delayed',
  'Completed',
];

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#727C74]">
          Loading project transparency report...
        </div>
      }
    >
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}

function ProjectDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    projects,
    followedProjectIds,
    activities,
    openContributeModal,
    toggleFollowProject,
    updateMilestoneStatus,
  } = useProofPath();

  const project = projects.find((p) => p.id === id);
  const [imgSrc, setImgSrc] = useState<string | null>(null);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#202923]">Project not found</h1>
        <p className="mt-2 text-sm text-[#727C74]">
          This project may have been cleared from browser storage or the link is
          incorrect.
        </p>
        <Link
          href="/projects"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#153C2C] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discovery
        </Link>
      </div>
    );
  }

  const fundingProgress = calculateProgress(project.raisedAmount, project.targetAmount);
  const spentPercentage = calculateProgress(project.reportedSpent, project.targetAmount);
  const remainingBudget = Math.max(0, project.targetAmount - project.reportedSpent);
  const completedMilestones = getCompletedMilestonesCount(project.milestones);
  const isFollowed = followedProjectIds.includes(project.id);
  const risk = calculateProjectRisk(project);
  const projectActivities = activities.filter((a) => a.projectId === project.id);

  return (
    <div className="pb-20">
      {/* Top Breadcrumb */}
      <div className="border-b border-[#E4E9E2] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#727C74] hover:text-[#153C2C]"
          >
            <ArrowLeft className="h-4 w-4" />
            All projects
          </Link>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-[#E4E9E2] bg-[#F7F8F5] px-2.5 py-1 font-mono text-xs font-medium text-[#202923]">
              Risk: {risk.level}
            </span>
            <span className="rounded-md bg-[#E9F4EC] px-2.5 py-1 text-xs font-semibold text-[#153C2C]">
              {project.status}
            </span>
          </div>
        </div>
      </div>

      {/* Header + 30-Second Financial & Progress Overview */}
      <section className="border-b border-[#E4E9E2] bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-md bg-[#E9F4EC] px-2.5 py-1 text-xs font-semibold text-[#153C2C]">
                  {project.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#727C74]">
                  <MapPin className="h-3.5 w-3.5 text-[#65B87A]" />
                  {project.location}
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202923] sm:text-4xl">
                {project.title}
              </h1>
              <p className="mt-2 text-sm text-[#727C74]">
                Organized by{' '}
                <span className="font-semibold text-[#202923]">
                  {project.organizer}
                </span>{' '}
                · Public Transparency Report (Demo Data)
              </p>

              <div className="mt-6 overflow-hidden rounded-2xl border border-[#E4E9E2] bg-[#E9F4EC]">
                <img
                  src={imgSrc || project.coverImage}
                  alt={project.title}
                  onError={() => setImgSrc('/images/project-water.jpg')}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E4E9E2] bg-[#F7F8F5] p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
                  Financial Transparency Snapshot
                </p>

                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <p className="font-mono text-3xl font-bold text-[#153C2C]">
                      {formatCurrency(project.raisedAmount)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#727C74]">
                      reported raised of {formatCurrency(project.targetAmount)} budget
                    </p>
                  </div>
                  <span className="rounded-lg border border-[#E4E9E2] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#153C2C]">
                    {fundingProgress}%
                  </span>
                </div>

                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E4E9E2]">
                  <div
                    className="h-full rounded-full bg-[#153C2C] transition-all duration-300"
                    style={{ width: `${fundingProgress}%` }}
                  />
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-xl border border-[#E4E9E2] bg-white p-3.5">
                  <div>
                    <p className="text-[11px] text-[#727C74]">Reported Spent</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#202923]">
                      {formatCurrency(project.reportedSpent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#727C74]">Remaining</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#153C2C]">
                      {formatCurrency(remainingBudget)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#727C74]">% Budget Spent</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#202923]">
                      {spentPercentage}%
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#E4E9E2] py-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs text-[#727C74]">
                      <Users className="h-3.5 w-3.5 text-[#153C2C]" />
                      Supporters (Demo)
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold text-[#202923]">
                      {project.supporterCount}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-xs text-[#727C74]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
                      Milestones
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold text-[#202923]">
                      {completedMilestones} of {project.milestones.length} done
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <button
                    type="button"
                    onClick={() => openContributeModal(project.id)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#153C2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0C291D]"
                  >
                    <HeartHandshake className="h-4 w-4 text-[#65B87A]" />
                    Contribute (Demo Mode)
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFollowProject(project.id)}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors ${
                      isFollowed
                        ? 'border-[#153C2C] bg-[#E9F4EC] text-[#153C2C]'
                        : 'border-[#E4E9E2] bg-white text-[#202923] hover:bg-white/80'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" />
                    {isFollowed ? 'Following Project' : 'Follow Progress'}
                  </button>
                </div>

                <p className="mt-4 flex items-center gap-1.5 text-xs text-[#727C74]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#65B87A]" />
                  Demo contribution only. No real funds or on-chain escrow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto mt-10 max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <RiskBadge risk={risk} />

        {/* Project Story + Budget Planned vs Reported Visualization */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#E4E9E2] bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="text-xl font-bold text-[#202923]">Project Scope & Intent</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
                  The Problem
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#727C74]">
                  {project.story.problem}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
                  Proposed Solution
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#727C74]">
                  {project.story.solution}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
                  Who Benefits
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#727C74]">
                  {project.story.beneficiaries}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
                  Expected Impact
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#727C74]">
                  {project.story.expectedImpact}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E9E2] bg-white p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#202923]">
                  Budget vs. Reported Spending
                </h2>
                <p className="mt-1 text-xs text-[#727C74]">
                  Category allocation of {formatCurrency(project.targetAmount)} target
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#153C2C]">
                {spentPercentage}% spent
              </span>
            </div>

            <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-[#F7F8F5]">
              {project.budgetBreakdown.map((item) => (
                <div
                  key={item.category}
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: item.color,
                  }}
                  title={`${item.category}: ${item.percentage}%`}
                />
              ))}
            </div>

            <div className="mt-6 space-y-4">
              {project.budgetBreakdown.map((item) => {
                const allocated = Math.round((project.targetAmount * item.percentage) / 100);
                const spentPct = allocated > 0 ? Math.min(100, Math.round((item.spentAmount / allocated) * 100)) : 0;
                const over = allocated > 0 && item.spentAmount > allocated;

                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-xs"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium text-[#202923]">
                          {item.category} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="font-mono text-xs">
                        <span className={over ? 'font-bold text-red-700' : 'font-semibold text-[#202923]'}>
                          {formatCurrency(item.spentAmount)}
                        </span>{' '}
                        <span className="text-[#727C74]">
                          / {formatCurrency(allocated)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9F4EC]">
                      <div
                        className={`h-full rounded-full ${over ? 'bg-red-600' : 'bg-[#153C2C]'}`}
                        style={{ width: `${spentPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Milestones Chronological Timeline */}
        <section className="rounded-2xl border border-[#E4E9E2] bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#202923]">
                Promised vs. Reported Milestones
              </h2>
              <p className="mt-1 text-sm text-[#727C74]">
                Milestone completion is organizer-reported; ProofPath does not independently verify physical completion.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#153C2C]">
              {completedMilestones} of {project.milestones.length} Completed
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {project.milestones.map((ms, idx) => (
              <div
                key={ms.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-5 lg:flex-row lg:items-center"
              >
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#727C74]">
                      M{idx + 1}
                    </span>
                    <h3 className="text-base font-semibold text-[#202923]">
                      {ms.title}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                        ms.status === 'Completed'
                          ? 'bg-[#E9F4EC] text-[#153C2C]'
                          : ms.status === 'Needs Review'
                            ? 'border border-amber-200 bg-amber-50 text-amber-800'
                            : ms.status === 'Delayed'
                              ? 'border border-red-200 bg-red-50 text-red-800'
                              : ms.status === 'In Progress'
                                ? 'border border-[#E4E9E2] bg-white text-[#153C2C]'
                                : 'border border-[#E4E9E2] bg-white text-[#727C74]'
                      }`}
                    >
                      {ms.status === 'Completed' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
                      ) : ms.status === 'Needs Review' ? (
                        <FileCheck2 className="h-3.5 w-3.5" />
                      ) : ms.status === 'Delayed' ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {ms.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#727C74]">{ms.description}</p>
                  {ms.latestUpdate && (
                    <p className="text-xs text-[#202923]">
                      <strong>Latest note:</strong> {ms.latestUpdate}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#727C74]">
                    <span className="font-mono">Planned: {ms.plannedDate}</span>
                    <span className="font-mono">Progress: {ms.progress}%</span>
                    <span>Evidence: {ms.evidenceStatus}</span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-2 text-sm lg:items-end">
                  <span className="font-mono font-semibold text-[#202923]">
                    {formatCurrency(ms.budgetAllocation)} budget
                  </span>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`status-${ms.id}`}
                      className="text-[11px] text-[#727C74]"
                    >
                      Demo status:
                    </label>
                    <select
                      id={`status-${ms.id}`}
                      value={ms.status}
                      onChange={(e) =>
                        updateMilestoneStatus(
                          project.id,
                          ms.id,
                          e.target.value as MilestoneStatus
                        )
                      }
                      className="cursor-pointer rounded-md border border-[#E4E9E2] bg-white px-2 py-1 text-xs text-[#202923] focus:border-[#153C2C] focus:outline-none"
                    >
                      {MILESTONE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <ProjectTransparencyReport project={project} />

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#202923]">
              Upload & Analyze New Evidence
            </h2>
            <p className="mt-1 text-sm text-[#727C74]">
              Test a receipt or invoice against this project&apos;s budget using live Google Gemini AI or built-in sample scenarios.
            </p>
          </div>
          <LiveEvidenceAnalyzer
            projectId={project.id}
            projectTitle={project.title}
            defaultCategory={project.budgetBreakdown[0]?.category || project.category}
            defaultContext={`${project.title} · ${project.milestones[0]?.title || 'Milestone expense'}`}
            defaultBudget={project.milestones[0]?.budgetAllocation || 1000}
          />
        </section>

        <section className="space-y-4">
          <div>
            <span className="inline-flex rounded-md bg-[#E9F4EC] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#153C2C]">
              Logged Seed Evidence
            </span>
            <h2 className="mt-2 text-xl font-bold text-[#202923]">
              Existing Project Evidence Records
            </h2>
          </div>
          <AIEvidenceReviewer evidenceList={project.evidence} />
        </section>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#E4E9E2] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#202923]">
              Organizer Updates
            </h2>
            {project.updates.length > 0 ? (
              <div className="mt-6 space-y-5">
                {project.updates.map((upd) => (
                  <div key={upd.id} className="border-l-2 border-[#65B87A] pl-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#727C74]">
                      <Calendar className="h-3.5 w-3.5" />
                      <span className="font-mono">{upd.date}</span>
                      <span>·</span>
                      <span>{upd.author}</span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#202923]">
                      {upd.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#727C74]">
                      {upd.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#727C74]">No organizer updates yet.</p>
            )}
          </section>

          <section className="rounded-2xl border border-[#E4E9E2] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#202923]">
              Project Audit Trail (Demo)
            </h2>
            <p className="mt-1 text-xs text-[#727C74]">
              Tracks session interactions and seed events. Not an immutable blockchain ledger.
            </p>
            {projectActivities.length > 0 ? (
              <div className="mt-5 space-y-4">
                {projectActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#202923]">
                        {act.title}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] text-[#727C74]">
                        {act.origin === 'demo_interaction' ? 'Session' : 'Seed'} · {act.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#727C74]">{act.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#727C74]">
                No recent audit events recorded for this project yet.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
