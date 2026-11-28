import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { RiskAssessment } from '@/types/project';

export function RiskBadge({ risk }: { risk: RiskAssessment }) {
  const styles =
    risk.level === 'LOW'
      ? {
          container: 'border-[#65B87A]/40 bg-[#E9F4EC]/50',
          badge: 'bg-[#153C2C] text-white',
          icon: <CheckCircle2 className="h-4 w-4 text-[#153C2C]" />,
        }
      : risk.level === 'MODERATE'
        ? {
            container: 'border-amber-200 bg-amber-50/60',
            badge: 'bg-amber-700 text-white',
            icon: <AlertTriangle className="h-4 w-4 text-amber-800" />,
          }
        : risk.level === 'HIGH'
          ? {
              container: 'border-red-200 bg-red-50/60',
              badge: 'bg-red-700 text-white',
              icon: <ShieldAlert className="h-4 w-4 text-red-800" />,
            }
          : {
              container: 'border-[#E4E9E2] bg-[#F7F8F5]',
              badge: 'bg-[#727C74] text-white',
              icon: <Info className="h-4 w-4 text-[#727C74]" />,
            };

  return (
    <div className={`rounded-2xl border p-6 ${styles.container}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {styles.icon}
          <h3 className="text-base font-semibold text-[#202923]">
            Rule-Based Review Indicator
          </h3>
        </div>
        <span
          className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold tracking-wide ${styles.badge}`}
        >
          {risk.level}
        </span>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-[#202923]">
        {risk.explanation}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E4E9E2] bg-white/90 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
            Contributing Factors
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#202923]">
            {risk.factors.map((f, idx) => (
              <li key={idx}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#E4E9E2] bg-white/90 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#727C74]">
            Recommended Actions
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#202923]">
            {risk.recommendedActions.map((a, idx) => (
              <li key={idx}>{a}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-3 text-[11px] text-[#727C74]">
        Deterministic calculation based on milestone status, spending vs. budget allocation, evidence coverage, and update recency. Higher levels indicate &ldquo;requires further review,&rdquo; not wrongdoing.
      </p>
    </div>
  );
}

