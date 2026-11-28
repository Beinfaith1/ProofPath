'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  FolderKanban,
  Receipt,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useProofPath } from '@/context/ProofPathContext';
import { formatCurrency } from '@/lib/format';
import { calculatePlatformStats } from '@/lib/risk';
import { ProjectCard } from '@/components/ProjectCard';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Discover',
    description: 'Inspect community projects, itemized budgets, and planned milestones.',
  },
  {
    step: '02',
    title: 'Contribute (Demo)',
    description: 'Test simulated contributions or connect Phantom (read-only address).',
  },
  {
    step: '03',
    title: 'Analyze Evidence',
    description: 'Upload receipts to Google Gemini to check budget alignment and gaps.',
  },
  {
    step: '04',
    title: 'Monitor Risk',
    description: 'Track rule-based review flags, spending ratios, and audit activity.',
  },
];

const TIMELINE_EVENTS = [
  {
    milestone: 'Milestone 1 · Hydrogeological Survey',
    budget: '$1,800 allocated',
    evidence: 'Survey report & site agreement',
    badge: 'Evidence logged',
    badgeTone: 'verified' as const,
    progress: '100% complete',
    date: 'Oct 18',
  },
  {
    milestone: 'Milestone 2 · Borehole Drilling & Casing',
    budget: '$4,200 allocated',
    evidence: '48-hour yield test photo & log',
    badge: 'Evidence logged',
    badgeTone: 'verified' as const,
    progress: '100% complete',
    date: 'Nov 05',
  },
  {
    milestone: 'Milestone 3 · Solar Pump & HDPE Piping',
    budget: '$3,600 allocated',
    evidence: 'Invoice #INV-4082 ($480 sub-line)',
    badge: 'Needs review',
    badgeTone: 'submitted' as const,
    progress: 'AI pre-checked · Awaiting delivery note',
    date: 'Nov 21',
  },
  {
    milestone: 'Milestone 4 · Tap Stands & Operator Training',
    budget: '$2,400 allocated',
    evidence: 'Concrete pads poured at 2 of 3 sites',
    badge: 'In Progress',
    badgeTone: 'progress' as const,
    progress: '35% complete',
    date: 'Active',
  },
];

export default function HomePage() {
  const { projects } = useProofPath();
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const stats = calculatePlatformStats(projects);

  const liveMetrics = [
    {
      label: 'Demo projects tracked',
      value: String(stats.totalProjects),
      note: `${stats.projectsCompleted} completed · ${stats.projectsInProgress} active`,
    },
    {
      label: 'Reported funding (Demo)',
      value: formatCurrency(stats.totalFunding),
      note: `${formatCurrency(stats.totalReportedSpent)} reported spent`,
    },
    {
      label: 'Milestones completed',
      value: `${stats.milestonesCompleted} / ${stats.totalMilestones}`,
      note: `${stats.evidenceSubmitted} evidence items logged`,
    },
    {
      label: 'Projects requiring review',
      value: String(stats.projectsRequiringReview),
      note: 'Flagged by rule-based risk check',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="border-b border-[#E4E9E2] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E9E2] bg-[#E9F4EC]/70 px-3.5 py-1 text-xs font-medium text-[#153C2C]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#65B87A]" />
                Follow the money. Verify the progress. Build trust.
              </div>

              <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-[#202923] sm:text-5xl lg:text-[52px]">
                Funding change shouldn&apos;t require blind trust.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#727C74] sm:text-lg">
                ProofPath is a project accountability and financial transparency
                platform. Track budgets, reported spending, milestones, and
                AI-assisted evidence checks in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#153C2C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0C291D]"
                >
                  Explore Projects
                  <ArrowRight className="h-4 w-4 text-[#65B87A]" />
                </Link>
                <Link
                  href="/analyzer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E4E9E2] bg-white px-6 py-3 text-sm font-semibold text-[#202923] transition-colors hover:bg-[#F7F8F5]"
                >
                  <ScanSearch className="h-4 w-4 text-[#153C2C]" />
                  AI Evidence Analyzer
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#727C74]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
                  Planned vs. reported spending
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
                  Live Gemini receipt review
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
                  Browser-local demo persistence
                </span>
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E4E9E2] bg-[#E9F4EC]">
                <img
                  src="/images/hero-community.jpg"
                  alt="Community engineers and residents inspecting a solar-assisted clean water tap station in rural Ethiopia"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <div className="mt-4 rounded-xl border border-[#E4E9E2] bg-white p-4 shadow-sm sm:absolute sm:-bottom-6 sm:left-6 sm:mt-0 sm:w-80">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#727C74]">
                    Sample Transparency Record
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-[#E9F4EC] px-2 py-0.5 text-[11px] font-semibold text-[#153C2C]">
                    Risk: MODERATE
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#202923]">
                  Clean Water for Goba
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E9F4EC]">
                  <div className="h-full w-[70%] rounded-full bg-[#153C2C]" />
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[#727C74]">
                  <span>$6,480 spent / $12,000 budget</span>
                  <span className="font-semibold text-[#153C2C]">54%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE DERIVED DEMO STATISTICS SECTION */}
      <section className="border-b border-[#E4E9E2] bg-[#F7F8F5] py-12 lg:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
              Live Demo Dataset Summary
            </p>
            <p className="text-xs text-[#727C74]">
              Calculated directly from active browser-session projects (Demo Data)
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {liveMetrics.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[#E4E9E2] bg-white p-5 sm:p-6"
              >
                <p className="font-mono text-2xl font-bold tracking-tight text-[#153C2C] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#202923]">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-xs text-[#727C74]">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS SECTION */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-[#202923] sm:text-4xl">
                Projects worth inspecting.
              </h2>
              <p className="mt-2 text-base text-[#727C74]">
                Clear budgets, milestone schedules, and rule-based review indicators.
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#153C2C] hover:text-[#0C291D]"
            >
              View all {stats.totalProjects} projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="border-y border-[#E4E9E2] bg-[#F7F8F5] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
              How ProofPath Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202923]">
              From budget allocation to evidence review.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col rounded-xl border border-[#E4E9E2] bg-white p-6"
              >
                <span className="font-mono text-xs font-semibold text-[#65B87A]">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#202923]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#727C74]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRANSPARENCY SECTION */}
      <section id="transparency" className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-md bg-[#E9F4EC] px-3 py-1 text-xs font-semibold text-[#153C2C]">
                <FileCheck2 className="h-3.5 w-3.5" />
                Accountability Architecture
              </div>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#202923] sm:text-4xl">
                Progress you can actually follow.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#727C74]">
                ProofPath connects project funding to milestones, reported
                spending, and supporting evidence—helping reviewers spot
                inconsistencies without claiming to prove fraud.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
                  <Receipt className="mt-0.5 h-5 w-5 shrink-0 text-[#153C2C]" />
                  <div>
                    <p className="text-sm font-semibold text-[#202923]">
                      Reported Data vs. Independent Verification
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#727C74]">
                      Uploading a receipt does not prove authenticity or
                      real-world completion. ProofPath surfaces what was
                      submitted and what questions remain.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#153C2C]" />
                  <div>
                    <p className="text-sm font-semibold text-[#202923]">
                      Server-Side Gemini Vision Analysis
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#727C74]">
                      Extract vendor, date, and totals from uploaded receipts
                      and compare them against category budgets in seconds.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#E4E9E2] bg-[#F7F8F5]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E9E2] bg-white px-6 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
                      Sample Project Audit Trail
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#202923]">
                      Clean Water for Goba · $12,000 Target
                    </p>
                  </div>
                  <Link
                    href="/projects/clean-water-for-goba"
                    className="text-xs font-semibold text-[#153C2C] hover:underline"
                  >
                    Open full report →
                  </Link>
                </div>

                <div className="divide-y divide-[#E4E9E2] p-6">
                  {TIMELINE_EVENTS.map((ev, index) => (
                    <div
                      key={ev.milestone}
                      className={`flex flex-col justify-between gap-3 sm:flex-row sm:items-center ${
                        index === 0 ? 'pb-4' : index === TIMELINE_EVENTS.length - 1 ? 'pt-4' : 'py-4'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-[#727C74]">
                            {ev.date}
                          </span>
                          <span className="text-sm font-semibold text-[#202923]">
                            {ev.milestone}
                          </span>
                        </div>
                        <p className="text-xs text-[#727C74]">
                          {ev.budget} · {ev.evidence}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                            ev.badgeTone === 'verified'
                              ? 'bg-[#E9F4EC] text-[#153C2C]'
                              : ev.badgeTone === 'submitted'
                                ? 'border border-amber-200 bg-amber-50 text-amber-800'
                                : 'border border-[#E4E9E2] bg-white text-[#727C74]'
                          }`}
                        >
                          {ev.badgeTone === 'verified' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
                          ) : ev.badgeTone === 'submitted' ? (
                            <FileCheck2 className="h-3.5 w-3.5 text-amber-700" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {ev.badge}
                        </span>
                        <span className="text-[11px] text-[#727C74]">
                          {ev.progress}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST PILLARS */}
      <section id="about" className="border-t border-[#E4E9E2] bg-[#F7F8F5] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#E4E9E2] bg-white p-6">
              <FolderKanban className="h-5 w-5 text-[#153C2C]" />
              <h3 className="mt-3 text-base font-semibold text-[#202923]">
                Rule-Based Risk Indicators
              </h3>
              <p className="mt-1.5 text-sm text-[#727C74]">
                Deterministic checks flag delayed milestones, missing evidence,
                and over-budget spending transparently.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E9E2] bg-white p-6">
              <ScanSearch className="h-5 w-5 text-[#153C2C]" />
              <h3 className="mt-3 text-base font-semibold text-[#202923]">
                Cautious AI Evidence Review
              </h3>
              <p className="mt-1.5 text-sm text-[#727C74]">
                Gemini extracts receipt fields and highlights discrepancies
                without making false authenticity claims.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E9E2] bg-white p-6">
              <Users className="h-5 w-5 text-[#153C2C]" />
              <h3 className="mt-3 text-base font-semibold text-[#202923]">
                Public Transparency Reports
              </h3>
              <p className="mt-1.5 text-sm text-[#727C74]">
                Every project page summarizes promised deliverables, financial
                progress, and open review questions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="bg-[#153C2C] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Good intentions deserve visible results.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#E9F4EC]/85">
            Inspect a project, test the AI Evidence Analyzer, or explore the
            transparency dashboard.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#65B87A] px-6 py-3 text-sm font-semibold text-[#0C291D] transition-colors hover:bg-[#77C78B]"
            >
              Explore Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/analyzer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Open AI Analyzer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
