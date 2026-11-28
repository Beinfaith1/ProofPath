'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  HeartHandshake,
  Info,
  PlusCircle,
  RotateCcw,
  ScanSearch,
  Wallet,
} from 'lucide-react';
import { useProofPath } from '@/context/ProofPathContext';
import {
  calculateProgress,
  formatCurrency,
  getCompletedMilestonesCount,
} from '@/lib/format';
import { calculatePlatformStats, calculateProjectRisk } from '@/lib/risk';
import { AIEvidenceReviewer } from '@/components/AIEvidenceReviewer';

export default function DashboardPage() {
  const {
    projects,
    contributions,
    followedProjectIds,
    activities,
    wallet,
    openWalletModal,
    openCreateModal,
    resetDemoData,
  } = useProofPath();

  const [confirmReset, setConfirmReset] = useState(false);

  const platformStats = calculatePlatformStats(projects);
  const totalContributed = contributions.reduce((sum, c) => sum + c.amount, 0);
  const supportedProjectIds = Array.from(
    new Set(contributions.map((c) => c.projectId))
  );
  const supportedProjects = projects.filter((p) =>
    supportedProjectIds.includes(p.id)
  );
  const followedProjects = projects.filter((p) =>
    followedProjectIds.includes(p.id)
  );

  const allEvidence = projects.flatMap((p) => p.evidence).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E9E2] pb-8 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex rounded-md bg-[#E9F4EC] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#153C2C]">
            Monitoring & Demo Dashboard
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#202923]">
            Impact & Accountability Overview
          </h1>
          <p className="mt-1 text-sm text-[#727C74]">
            Track browser-local demo contributions, milestone status, risk indicators, and AI evidence reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/analyzer"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E4E9E2] bg-white px-4 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
          >
            <ScanSearch className="h-4 w-4 text-[#153C2C]" />
            AI Analyzer
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#153C2C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0C291D]"
          >
            <PlusCircle className="h-4 w-4 text-[#65B87A]" />
            New Project
          </button>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2.5 text-xs font-medium text-[#727C74] hover:border-red-300 hover:text-red-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5">
              <span className="text-xs font-medium text-red-900">Restore seed data?</span>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="cursor-pointer rounded bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer text-xs font-medium text-[#727C74] hover:text-[#202923]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Browser-local persistence notice */}
      <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#E4E9E2] bg-white px-4 py-3 text-xs text-[#727C74]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
        <span>
          <strong>Browser-Local Persistence:</strong> Changes made in this demo are saved in your browser&apos;s <code className="font-mono">localStorage</code> so they survive refreshes. This is not a shared database; another visitor will not see projects you create locally.
        </span>
      </div>

      {/* Overview Stats (consistent with Landing Page) */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E4E9E2] bg-white p-5">
          <p className="text-xs font-medium text-[#727C74]">Platform Demo Projects</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#153C2C]">
            {platformStats.totalProjects}
          </p>
          <p className="mt-1 text-xs text-[#727C74]">
            {platformStats.projectsRequiringReview} requiring review
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E9E2] bg-white p-5">
          <p className="text-xs font-medium text-[#727C74]">
            Your Demo Contributions
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#153C2C]">
            {formatCurrency(totalContributed)}
          </p>
          <p className="mt-1 text-xs text-[#727C74]">
            Across {supportedProjects.length} projects (Simulated)
          </p>
        </div>
        <div className="rounded-xl border border-[#E4E9E2] bg-white p-5">
          <p className="text-xs font-medium text-[#727C74]">Projects Followed</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#153C2C]">
            {followedProjects.length}
          </p>
          <p className="mt-1 text-xs text-[#727C74]">Saved in localStorage</p>
        </div>
        <div className="rounded-xl border border-[#E4E9E2] bg-white p-5">
          <p className="text-xs font-medium text-[#727C74]">
            Platform Milestones Done
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#153C2C]">
            {platformStats.milestonesCompleted} / {platformStats.totalMilestones}
          </p>
          <p className="mt-1 text-xs text-[#727C74]">
            {platformStats.evidenceSubmitted} evidence records
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section className="overflow-hidden rounded-2xl border border-[#E4E9E2] bg-white">
            <div className="flex items-center justify-between border-b border-[#E4E9E2] px-6 py-4">
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-[#153C2C]" />
                <h2 className="text-base font-semibold text-[#202923]">
                  Supported Projects (Demo)
                </h2>
              </div>
              <span className="text-xs text-[#727C74]">
                {contributions.length} demo contributions
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E4E9E2] bg-[#F7F8F5] text-xs uppercase text-[#727C74]">
                  <tr>
                    <th className="px-6 py-3 font-medium">Project</th>
                    <th className="px-6 py-3 font-medium">Risk</th>
                    <th className="px-6 py-3 font-medium">Funding</th>
                    <th className="px-6 py-3 font-medium">Milestones</th>
                    <th className="px-6 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E9E2]">
                  {supportedProjects.map((proj) => {
                    const pct = calculateProgress(
                      proj.raisedAmount,
                      proj.targetAmount
                    );
                    const done = getCompletedMilestonesCount(proj.milestones);
                    const risk = calculateProjectRisk(proj);
                    return (
                      <tr key={proj.id} className="hover:bg-[#F7F8F5]/60">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#202923]">
                            {proj.title}
                          </p>
                          <p className="text-xs text-[#727C74]">
                            {proj.location}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded bg-[#F7F8F5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#202923]">
                            {risk.level}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E9F4EC]">
                              <div
                                className="h-full bg-[#153C2C]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="font-mono text-xs font-semibold text-[#153C2C]">
                              {pct}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs text-[#727C74]">
                          {done} of {proj.milestones.length} done
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/projects/${proj.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#153C2C] hover:underline"
                          >
                            Inspect
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-[#202923]">
              Seed Evidence Review Queue
            </h2>
            <AIEvidenceReviewer evidenceList={allEvidence} />
          </section>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-2xl border border-[#E4E9E2] bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#153C2C]" />
                <h2 className="text-base font-semibold text-[#202923]">
                  Phantom Wallet
                </h2>
              </div>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  wallet.connected
                    ? 'bg-[#E9F4EC] text-[#153C2C]'
                    : 'bg-[#F7F8F5] text-[#727C74]'
                }`}
              >
                {wallet.connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            {wallet.connected ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#727C74]">
                    {wallet.isSimulated ? 'Simulated Address' : 'Connected Public Address'}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#202923] break-all">
                    {wallet.address}
                  </p>
                  <p className="mt-1 text-xs text-[#727C74]">
                    {wallet.statusLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openWalletModal}
                  className="w-full cursor-pointer rounded-lg border border-[#E4E9E2] bg-white py-2 text-xs font-semibold text-[#202923] hover:bg-[#F7F8F5]"
                >
                  Manage Wallet Connection
                </button>
              </div>
            ) : (
              <div className="mt-4">
                <p className="text-xs leading-relaxed text-[#727C74]">
                  Connect Phantom for read-only public address display, or use a simulated demo session. No on-chain transfers or escrow.
                </p>
                <button
                  type="button"
                  onClick={openWalletModal}
                  className="mt-4 w-full cursor-pointer rounded-lg bg-[#153C2C] py-2.5 text-sm font-semibold text-white hover:bg-[#0C291D]"
                >
                  Connect Phantom
                </button>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#E4E9E2] bg-white p-6">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#153C2C]" />
              <h2 className="text-base font-semibold text-[#202923]">
                Followed Projects
              </h2>
            </div>
            <div className="mt-4 space-y-2.5">
              {followedProjects.map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.id}`}
                  className="flex items-center justify-between rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] px-3.5 py-2.5 text-sm hover:border-[#153C2C]"
                >
                  <span className="font-medium text-[#202923]">{proj.title}</span>
                  <span className="font-mono text-xs font-semibold text-[#153C2C]">
                    {calculateProgress(proj.raisedAmount, proj.targetAmount)}%
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E4E9E2] bg-white p-6">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#153C2C]" />
              <h2 className="text-base font-semibold text-[#202923]">
                Audit Trail (Demo)
              </h2>
            </div>
            <div className="mt-4 space-y-4">
              {activities.slice(0, 8).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65B87A]" />
                  <div>
                    <Link
                      href={`/projects/${act.projectId}`}
                      className="text-xs font-semibold text-[#202923] hover:text-[#153C2C]"
                    >
                      {act.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#727C74]">
                      {act.description}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#727C74]">
                      {act.origin === 'demo_interaction' ? 'Session' : 'Seed'} · {act.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
