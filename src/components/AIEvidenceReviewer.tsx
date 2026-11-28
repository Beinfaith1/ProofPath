'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  ScanSearch,
  ShieldAlert,
} from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { EvidenceItem } from '@/types/project';

export function AIEvidenceReviewer({
  evidenceList,
  initialEvidenceId,
}: {
  evidenceList: EvidenceItem[];
  initialEvidenceId?: string;
}) {
  const [selectedId, setSelectedId] = useState<string>(
    initialEvidenceId || evidenceList[0]?.id || ''
  );

  if (evidenceList.length === 0) {
    return (
      <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-6 text-sm text-[#727C74]">
        No evidence items have been uploaded for this project yet.
      </div>
    );
  }

  const selected =
    evidenceList.find((item) => item.id === selectedId) || evidenceList[0];
  const { aiAnalysis } = selected;

  return (
    <div className="rounded-xl border border-[#E4E9E2] bg-white">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E4E9E2] bg-[#F7F8F5] px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#153C2C] text-white">
            <ScanSearch className="h-4 w-4 text-[#65B87A]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#202923]">
              AI-Assisted Evidence Review
            </h3>
            <p className="text-xs text-[#727C74]">
              Deterministic demo analysis · Compares extracted receipt data against milestone budgets
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center rounded-md border border-[#E4E9E2] bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#153C2C]">
          Demo AI Analysis
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Evidence selector */}
        <div className="border-b border-[#E4E9E2] p-4 lg:col-span-5 lg:border-b-0 lg:border-r">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
            Select Evidence Item
          </p>
          <div className="mt-3 space-y-2">
            {evidenceList.map((item) => {
              const active = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#153C2C] bg-[#E9F4EC]/70'
                      : 'border-[#E4E9E2] bg-white hover:bg-[#F7F8F5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#153C2C]">
                      <FileText className="h-3.5 w-3.5" />
                      {item.type}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                        item.reviewStatus === 'Verified'
                          ? 'bg-[#E9F4EC] text-[#153C2C]'
                          : item.reviewStatus === 'Needs clarification'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-[#F7F8F5] text-[#727C74]'
                      }`}
                    >
                      {item.reviewStatus}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#202923]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#727C74]">
                    {item.milestoneName} · {item.uploadDate}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Structured AI Review output */}
        <div className="p-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {typeof aiAnalysis.receiptTotal === 'number' && (
              <div className="rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-3">
                <p className="text-xs text-[#727C74]">Extracted Receipt Total</p>
                <p className="mt-1 text-lg font-semibold text-[#202923]">
                  {formatCurrency(aiAnalysis.receiptTotal)}
                </p>
              </div>
            )}
            <div className="rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-3">
              <p className="text-xs text-[#727C74]">Milestone Budget</p>
              <p className="mt-1 text-lg font-semibold text-[#202923]">
                {formatCurrency(aiAnalysis.milestoneBudget)}
              </p>
            </div>
            <div className="rounded-lg border border-[#E4E9E2] bg-[#E9F4EC]/60 p-3">
              <p className="text-xs text-[#153C2C]">Budget Comparison</p>
              <p className="mt-1 text-sm font-semibold text-[#153C2C]">
                {aiAnalysis.differenceLabel}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
              Extracted Information
            </h4>
            <dl className="mt-2 divide-y divide-[#E4E9E2] rounded-lg border border-[#E4E9E2]">
              {aiAnalysis.extractedFields.map((field) => (
                <div
                  key={field.label}
                  className="flex flex-col justify-between gap-1 px-3.5 py-2.5 text-sm sm:flex-row sm:items-center"
                >
                  <dt className="text-[#727C74]">{field.label}</dt>
                  <dd className="font-medium text-[#202923]">{field.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
              Consistency Check
            </h4>
            {aiAnalysis.inconsistencies.length > 0 ? (
              <div className="mt-2 space-y-2">
                {aiAnalysis.inconsistencies.map((issue, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{issue}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#E9F4EC]/50 p-3 text-xs text-[#153C2C]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#65B87A]" />
                <span>No obvious amount or date discrepancy detected against milestone scope.</span>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
              AI Review Summary
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#202923]">
              {aiAnalysis.summary}
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2.5 text-xs text-[#727C74]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
            <span>{aiAnalysis.authenticityNote}</span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#727C74]">
            <Info className="h-3.5 w-3.5" />
            Ready for future OCR/LLM verification API integration.
          </p>
        </div>
      </div>
    </div>
  );
}
