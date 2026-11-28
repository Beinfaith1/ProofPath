import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LiveEvidenceAnalyzer } from '@/components/LiveEvidenceAnalyzer';

export default function AnalyzerPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#727C74] hover:text-[#153C2C]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <div className="mt-4 mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
          Accountability Workbench
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#202923]">
          AI Evidence Analyzer
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#727C74]">
          Upload a receipt or invoice image to extract financial fields and
          check budget consistency via Google Gemini, or run the built-in
          simulated demo scenarios.
        </p>
      </div>

      <LiveEvidenceAnalyzer />
    </div>
  );
}

