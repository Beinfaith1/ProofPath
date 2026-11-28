'use client';

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileImage,
  Info,
  Loader2,
  RefreshCw,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { DEMO_SCENARIOS, DemoScenario } from '@/data/demoScenarios';
import { useProofPath } from '@/context/ProofPathContext';
import { formatCurrency } from '@/lib/format';
import { EvidenceAnalysisResponse } from '@/types/project';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB

export function LiveEvidenceAnalyzer({
  projectId,
  projectTitle,
  defaultCategory = 'Equipment & Piping',
  defaultContext = '',
  defaultBudget = 1200,
  defaultPreviouslySpent = 0,
}: {
  projectId?: string;
  projectTitle?: string;
  defaultCategory?: string;
  defaultContext?: string;
  defaultBudget?: number;
  defaultPreviouslySpent?: number;
}) {
  const { recordAIAnalysisActivity } = useProofPath();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>('');

  const [expectedCategory, setExpectedCategory] = useState(defaultCategory);
  const [milestoneContext, setMilestoneContext] = useState(
    defaultContext || (projectTitle ? `${projectTitle} milestone expense` : 'Community project procurement')
  );
  const [budgetAllocation, setBudgetAllocation] = useState<string>(String(defaultBudget));
  const [previouslySpent, setPreviouslySpent] = useState<string>(String(defaultPreviouslySpent));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvidenceAnalysisResponse | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please select a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('File exceeds the 3 MB limit. Please upload a smaller receipt image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
      setMimeType(file.type);
      setFileName(file.name);
      setResult(null);
    };
    reader.onerror = () => {
      setError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const clearDocument = () => {
    setFileName(null);
    setMimeType('');
    setPreviewUrl(null);
    setImageBase64('');
    setError(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const runLiveAnalysis = async () => {
    if (!imageBase64 || !mimeType) {
      setError('Please upload a receipt or invoice image first, or try a Demo Analysis scenario.');
      return;
    }

    const budget = Number(budgetAllocation);
    const spent = Number(previouslySpent);
    if (!Number.isFinite(budget) || budget < 0 || !Number.isFinite(spent) || spent < 0) {
      setError('Budget allocation and previously reported spending must be valid non-negative numbers.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/analyze-evidence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          expectedCategory: expectedCategory.trim(),
          milestoneContext: milestoneContext.trim(),
          budgetAllocation: budget,
          previouslySpent: spent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Live AI analysis failed. Please retry.');
        setResult(null);
        return;
      }

      const typed = data as EvidenceAnalysisResponse;
      setResult(typed);
      if (projectId && projectTitle) {
        recordAIAnalysisActivity(
          projectId,
          projectTitle,
          typed.assessment.summary,
          typed.assessment.budgetExceeded || typed.assessment.status === 'needs_review'
        );
      }
    } catch {
      setError('Network error while contacting the analysis endpoint. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const loadDemoScenario = (scenario: DemoScenario) => {
    setError(null);
    setFileName(`${scenario.id}-sample-receipt.svg`);
    setPreviewUrl(scenario.previewImageSvg);
    setImageBase64('');
    setMimeType('');
    setExpectedCategory(scenario.category);
    setMilestoneContext(scenario.milestoneContext);
    setBudgetAllocation(String(scenario.budgetAllocation));
    setPreviouslySpent(String(scenario.previouslySpent));
    setResult(scenario.result);
  };

  return (
    <div className="rounded-2xl border border-[#E4E9E2] bg-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E4E9E2] bg-[#F7F8F5] px-6 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#153C2C] text-white">
            <ScanSearch className="h-5 w-5 text-[#65B87A]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#202923]">
              AI Evidence Analyzer
            </h3>
            <p className="text-xs text-[#727C74]">
              Upload a receipt or invoice for server-side Gemini structured review, or test with sample scenarios.
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[#E4E9E2] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#153C2C]">
          <Sparkles className="h-3.5 w-3.5 text-[#65B87A]" />
          Gemini Vision + Budget Check
        </span>
      </div>

      {/* Demo Scenarios Bar */}
      <div className="border-b border-[#E4E9E2] bg-[#E9F4EC]/40 px-6 py-3.5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
              Try Demo Analysis (Simulated Sample Data)
            </p>
            <p className="text-xs text-[#727C74]">
              Test how ProofPath flags consistent vs. over-budget receipts without needing an upload.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => loadDemoScenario(sc)}
                className="cursor-pointer rounded-lg border border-[#153C2C]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#153C2C] transition-colors hover:border-[#153C2C] hover:bg-[#E9F4EC]"
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Upload & Context Form */}
        <div className="space-y-4 border-b border-[#E4E9E2] p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#727C74]">
              1. Upload Receipt / Invoice (JPEG, PNG, WebP · Max 3 MB)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
              id="evidence-upload-input"
            />

            {previewUrl ? (
              <div className="mt-2.5 overflow-hidden rounded-xl border border-[#E4E9E2] bg-[#F7F8F5]">
                <div className="relative aspect-[4/3] w-full bg-white">
                  <img
                    src={previewUrl}
                    alt="Uploaded document preview"
                    className="h-full w-full object-contain p-2"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-[#E4E9E2] px-3 py-2 text-xs">
                  <span className="truncate font-medium text-[#202923]">
                    {fileName || 'Document preview'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="cursor-pointer font-semibold text-[#153C2C] hover:underline"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={clearDocument}
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-red-700 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2.5 flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#727C74]/50 bg-[#F7F8F5] px-4 py-8 text-center transition-colors hover:border-[#153C2C] hover:bg-[#E9F4EC]/30"
              >
                <Upload className="h-6 w-6 text-[#153C2C]" />
                <p className="mt-2 text-sm font-semibold text-[#202923]">
                  Click to upload receipt or invoice
                </p>
                <p className="mt-0.5 text-xs text-[#727C74]">
                  JPEG, PNG, or WebP up to 3 MB
                </p>
              </button>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#727C74]">
              2. Budget & Milestone Context
            </label>
            <div>
              <label className="block text-xs font-medium text-[#202923]">
                Expected expense category
              </label>
              <input
                type="text"
                value={expectedCategory}
                onChange={(e) => setExpectedCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E4E9E2] bg-white px-3 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#202923]">
                Milestone / project context
              </label>
              <input
                type="text"
                value={milestoneContext}
                onChange={(e) => setMilestoneContext(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E4E9E2] bg-white px-3 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#202923]">
                  Budget allocation ($)
                </label>
                <input
                  type="number"
                  min={0}
                  value={budgetAllocation}
                  onChange={(e) => setBudgetAllocation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E4E9E2] bg-white px-3 py-2 font-mono text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#202923]">
                  Previously spent ($)
                </label>
                <input
                  type="number"
                  min={0}
                  value={previouslySpent}
                  onChange={(e) => setPreviouslySpent(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E4E9E2] bg-white px-3 py-2 font-mono text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-3 text-[11px] text-[#727C74]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#153C2C]" />
            <span>
              Uploaded documents are sent to Google Gemini via a secure server route for analysis and are not stored permanently.
            </span>
          </div>

          <button
            type="button"
            disabled={loading || !imageBase64}
            onClick={runLiveAnalysis}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#153C2C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C291D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing with Gemini...
              </>
            ) : (
              <>
                <ScanSearch className="h-4 w-4 text-[#65B87A]" />
                Run Live AI Analysis
              </>
            )}
          </button>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
              <p className="font-semibold">Analysis Error</p>
              <p className="mt-1">{error}</p>
              {imageBase64 && (
                <button
                  type="button"
                  onClick={runLiveAnalysis}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 font-semibold text-red-800 underline"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry live analysis
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Structured Result */}
        <div className="p-6 lg:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E4E9E2] bg-[#F7F8F5]/60 p-8 text-center">
              <FileImage className="h-8 w-8 text-[#727C74]" />
              <p className="mt-3 text-sm font-semibold text-[#202923]">
                No analysis output yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#727C74]">
                Upload a receipt image and click <strong>Run Live AI Analysis</strong>, or select one of the <strong>Try Demo Analysis</strong> scenarios above.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Mode Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {result.mode === 'demo_simulated' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">
                    DEMO DATA — SIMULATED ANALYSIS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E9F4EC] px-2.5 py-1 text-xs font-semibold text-[#153C2C]">
                    <Sparkles className="h-3.5 w-3.5 text-[#65B87A]" />
                    LIVE GEMINI ANALYSIS ({result.modelUsed})
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                    result.assessment.status === 'consistent'
                      ? 'bg-[#E9F4EC] text-[#153C2C]'
                      : result.assessment.status === 'needs_review'
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : 'bg-[#F7F8F5] text-[#727C74] border border-[#E4E9E2]'
                  }`}
                >
                  {result.assessment.status === 'consistent' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                  )}
                  Status: {result.assessment.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Summary */}
              <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
                  Assessment Summary
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#202923]">
                  {result.assessment.summary}
                </p>
              </div>

              {/* Extracted Document Grid */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
                  Extracted Document Fields
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <FieldBox label="Vendor" value={result.document.vendor || 'Not visible'} />
                  <FieldBox label="Doc #" value={result.document.documentNumber || 'Not visible'} mono />
                  <FieldBox label="Date" value={result.document.date || 'Not visible'} mono />
                  <FieldBox
                    label="Total Amount"
                    value={
                      result.document.totalAmount !== null
                        ? `${formatCurrency(result.document.totalAmount)} ${result.document.currency}`.trim()
                        : 'Unreadable'
                    }
                    mono
                  />
                  <FieldBox
                    label="Tax"
                    value={
                      result.document.tax !== null
                        ? formatCurrency(result.document.tax)
                        : 'Not itemized'
                    }
                    mono
                  />
                  <FieldBox
                    label="Readability"
                    value={result.document.readability.replace(/_/g, ' ')}
                  />
                </div>
              </div>

              {/* Concerns & Missing Info */}
              {(result.assessment.concerns.length > 0 ||
                result.assessment.missingInformation.length > 0) && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {result.assessment.concerns.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                        Concerns Flagged
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-amber-900">
                        {result.assessment.concerns.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {result.assessment.missingInformation.length > 0 && (
                    <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
                        Missing Information
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#202923]">
                        {result.assessment.missingInformation.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Reviewer Questions & Recommendations */}
              {result.assessment.recommendedQuestions.length > 0 && (
                <div className="rounded-xl border border-[#E4E9E2] bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
                    Recommended Reviewer Questions
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#202923]">
                    {result.assessment.recommendedQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Disclaimer */}
              <div className="flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] px-3.5 py-2.5 text-xs text-[#727C74]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
                <span>{result.disclaimer}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FieldBox({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-2.5">
      <p className="text-[11px] text-[#727C74]">{label}</p>
      <p
        className={`mt-0.5 truncate text-xs font-semibold text-[#202923] ${
          mono ? 'font-mono' : ''
        }`}
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

