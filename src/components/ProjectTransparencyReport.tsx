'use client';

import React, { useState } from 'react';
import { Loader2, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import { calculateProjectRisk } from '@/lib/risk';
import { Project, ProjectTransparencyReportData } from '@/types/project';

export function ProjectTransparencyReport({ project }: { project: Project }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ProjectTransparencyReportData | null>(null);

  const generateReport = async () => {
    setLoading(true);
    setError(null);
    const risk = calculateProjectRisk(project);

    try {
      const res = await fetch('/api/ai/project-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectSummary: {
            title: project.title,
            category: project.category,
            location: project.location,
            organizer: project.organizer,
            status: project.status,
            targetBudget: project.targetAmount,
            reportedRaised: project.raisedAmount,
            reportedSpent: project.reportedSpent,
            milestones: project.milestones.map((m) => ({
              title: m.title,
              status: m.status,
              budget: m.budgetAllocation,
              plannedDate: m.plannedDate,
              evidenceStatus: m.evidenceStatus,
            })),
            evidenceCount: project.evidence.length,
            updatesCount: project.updates.length,
            ruleBasedRisk: risk.level,
            riskFactors: risk.factors,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not generate AI transparency report.');
        return;
      }
      setReport(data as ProjectTransparencyReportData);
    } catch {
      setError('Network error while generating AI transparency report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#E4E9E2] bg-white p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E9F4EC] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#153C2C]">
            <Sparkles className="h-3.5 w-3.5 text-[#65B87A]" />
            Project-Level AI Report
          </span>
          <h2 className="mt-2 text-xl font-bold text-[#202923]">
            AI Project Transparency Summary
          </h2>
          <p className="mt-1 text-sm text-[#727C74]">
            Synthesizes reported project data, milestones, budget, and evidence gaps using Gemini.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={generateReport}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#153C2C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C291D] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : report ? (
            <>
              <RefreshCw className="h-4 w-4 text-[#65B87A]" />
              Regenerate Report
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-[#65B87A]" />
              Generate AI Report
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <p className="font-semibold">Live AI Report Unavailable</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {report && (
        <div className="mt-6 space-y-4 border-t border-[#E4E9E2] pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ReportBlock title="1. Project Overview" body={report.projectOverview} />
            <ReportBlock title="2. Progress Summary" body={report.progressSummary} />
            <ReportBlock title="3. Financial Overview" body={report.financialOverview} />
            <ReportBlock title="4. Evidence Completeness" body={report.evidenceCompleteness} />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <ReportList title="5. Potential Concerns" items={report.potentialConcerns} />
            <ReportList title="6. Unanswered Questions" items={report.unansweredQuestions} />
            <ReportList title="7. Recommended Next Steps" items={report.recommendedNextSteps} />
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] px-3.5 py-2.5 text-xs text-[#727C74]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
            <span>
              {report.disclaimer} {report.modelUsed ? `(Model: ${report.modelUsed})` : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function ReportBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[#202923]">{body}</p>
    </div>
  );
}

function ReportList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-[#E4E9E2] bg-white p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
        {title}
      </h3>
      {items.length > 0 ? (
        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#202923]">
          {items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-[#727C74]">None identified.</p>
      )}
    </div>
  );
}

