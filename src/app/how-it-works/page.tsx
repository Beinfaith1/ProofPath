import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  ScanSearch,
  ShieldAlert,
} from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Browse local community initiatives with upfront budgets, organizer profiles, and defined implementation phases.',
  },
  {
    number: '02',
    title: 'Contribute',
    description:
      'Support projects with a clear funding purpose. In this MVP, contributions run in Demo Mode with no real funds transferred.',
  },
  {
    number: '03',
    title: 'Follow progress',
    description:
      'Track each milestone from Pending to In Progress, Submitted for Review, and Completed with organizer updates.',
  },
  {
    number: '04',
    title: 'Review impact',
    description:
      'Inspect submitted receipts and photos alongside AI-assisted budget consistency checks and verification status.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="pb-20">
      <section className="border-b border-[#E4E9E2] bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
            How ProofPath Works
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#202923] sm:text-5xl">
            Accountability built into every funding milestone.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#727C74]">
            ProofPath pairs clear milestone planning with structured evidence
            reporting so supporters can see what was funded, what was delivered,
            and what still requires verification.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-[#E4E9E2] bg-white p-7"
            >
              <span className="font-mono text-sm font-bold text-[#65B87A]">
                {step.number}
              </span>
              <h2 className="mt-3 text-xl font-bold text-[#202923]">
                {step.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#727C74]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="verification" className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E4E9E2] bg-white p-8 sm:p-10">
          <div className="flex items-center gap-2.5 text-[#153C2C]">
            <ScanSearch className="h-5 w-5" />
            <h2 className="text-xl font-bold">
              Honest AI-Assisted Evidence Review
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#727C74]">
            When an organizer uploads a receipt or progress photo, ProofPath
            runs structured checks to extract totals, dates, and merchant names
            and compares them against the milestone&apos;s allocated budget.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
              <FileCheck2 className="h-4 w-4 text-[#153C2C]" />
              <p className="mt-2 text-sm font-semibold text-[#202923]">
                1. Evidence Submitted
              </p>
              <p className="mt-1 text-xs text-[#727C74]">
                Organizer uploads receipts or site photos tied to a specific milestone.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
              <ShieldAlert className="h-4 w-4 text-[#153C2C]" />
              <p className="mt-2 text-sm font-semibold text-[#202923]">
                2. AI Pre-Check
              </p>
              <p className="mt-1 text-xs text-[#727C74]">
                Flags budget variance or missing quantities without claiming authenticity.
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
              <CheckCircle2 className="h-4 w-4 text-[#65B87A]" />
              <p className="mt-2 text-sm font-semibold text-[#202923]">
                3. Independent Review
              </p>
              <p className="mt-1 text-xs text-[#727C74]">
                Marked verified only after regional partner or committee sign-off.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#153C2C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C291D]"
            >
              Explore Projects
              <ArrowRight className="h-4 w-4 text-[#65B87A]" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E4E9E2] bg-white px-5 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
