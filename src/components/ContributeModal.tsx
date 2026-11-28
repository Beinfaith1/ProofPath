'use client';

import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Info, ShieldCheck, X } from 'lucide-react';
import { useProofPath } from '@/context/ProofPathContext';
import { calculateProgress, formatCurrency } from '@/lib/format';

const PRESET_AMOUNTS = [10, 25, 50, 100];
const PAYMENT_METHODS = [
  'Demo Card (Visa •••• 4242)',
  'Demo Bank Transfer',
  'Phantom (Demo Mode)',
];

export function ContributeModal() {
  const {
    projects,
    activeContributeProjectId,
    closeContributeModal,
    contributeToProject,
  } = useProofPath();

  const [selectedAmount, setSelectedAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!activeContributeProjectId) return null;

  const project = projects.find((p) => p.id === activeContributeProjectId);
  if (!project) return null;

  const activeAmount = customAmount.trim()
    ? Number(customAmount)
    : selectedAmount;

  const handleClose = () => {
    setIsConfirmed(false);
    setError(null);
    setCustomAmount('');
    setSelectedAmount(25);
    closeContributeModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(activeAmount) || activeAmount <= 0) {
      setError('Please enter a valid contribution amount greater than $0.');
      return;
    }
    if (activeAmount > 100000) {
      setError('Demo contribution limit is $100,000 per entry.');
      return;
    }
    setError(null);
    contributeToProject(project.id, Math.round(activeAmount), paymentMethod);
    setIsConfirmed(true);
  };

  const updatedProgress = calculateProgress(project.raisedAmount, project.targetAmount);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C291D]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contribute-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E4E9E2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E4E9E2] px-6 py-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E9F4EC] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#153C2C]">
              Demo Mode
            </span>
            <h2
              id="contribute-modal-title"
              className="mt-1 text-lg font-semibold text-[#202923]"
            >
              {isConfirmed ? 'Demo Contribution Confirmed' : 'Support Initiative'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#727C74] hover:bg-[#F7F8F5] hover:text-[#202923]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isConfirmed ? (
          <div className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F4EC] text-[#153C2C]">
                <CheckCircle2 className="h-7 w-7 text-[#65B87A]" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-[#202923]">
                Thank you for testing ProofPath
              </h3>
              <p className="mt-2 text-sm text-[#727C74]">
                Your simulated contribution of{' '}
                <span className="font-semibold text-[#153C2C]">
                  {formatCurrency(Math.round(activeAmount))}
                </span>{' '}
                to <span className="font-medium text-[#202923]">{project.title}</span>{' '}
                has been recorded in this session.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#727C74]">Updated project funding</span>
                <span className="font-semibold text-[#153C2C]">
                  {formatCurrency(project.raisedAmount)} ({updatedProgress}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E4E9E2]">
                <div
                  className="h-full rounded-full bg-[#153C2C] transition-all"
                  style={{ width: `${updatedProgress}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#727C74]">
                <span>Payment method: {paymentMethod}</span>
                <span>Supporters: {project.supporterCount}</span>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#E9F4EC]/50 px-3.5 py-2.5 text-xs text-[#153C2C]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
              <span>Demo contribution only. No real funds are transferred.</span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full cursor-pointer rounded-lg bg-[#153C2C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C291D]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-[#727C74]">
                Selected Project
              </p>
              <p className="mt-1 font-semibold text-[#202923]">{project.title}</p>
              <p className="mt-0.5 text-xs text-[#727C74]">
                {project.location} · {formatCurrency(project.raisedAmount)} raised of{' '}
                {formatCurrency(project.targetAmount)}
              </p>
            </div>

            <div className="mt-5">
              <label className="block text-sm font-medium text-[#202923]">
                Select contribution amount (USD)
              </label>
              <div className="mt-2.5 grid grid-cols-4 gap-2.5">
                {PRESET_AMOUNTS.map((amt) => {
                  const active = !customAmount.trim() && selectedAmount === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amt);
                        setCustomAmount('');
                        setError(null);
                      }}
                      className={`cursor-pointer rounded-lg border py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? 'border-[#153C2C] bg-[#153C2C] text-white'
                          : 'border-[#E4E9E2] bg-white text-[#202923] hover:bg-[#F7F8F5]'
                      }`}
                    >
                      ${amt}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3">
                <label htmlFor="custom-amount" className="sr-only">
                  Custom amount
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-[#727C74]">
                    $
                  </span>
                  <input
                    id="custom-amount"
                    type="number"
                    min={1}
                    step={1}
                    placeholder="Or enter custom amount"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setError(null);
                    }}
                    className="w-full rounded-lg border border-[#E4E9E2] bg-white py-2.5 pl-8 pr-4 text-sm text-[#202923] placeholder:text-[#727C74] focus:border-[#153C2C] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="payment-method"
                className="block text-sm font-medium text-[#202923]"
              >
                Payment method (Demo)
              </label>
              <div className="relative mt-2">
                <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727C74]" />
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full cursor-pointer rounded-lg border border-[#E4E9E2] bg-white py-2.5 pl-10 pr-4 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p className="mt-3 text-xs font-medium text-red-700">{error}</p>
            )}

            <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#E9F4EC]/50 px-3.5 py-2.5 text-xs text-[#153C2C]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
              <span>Demo contribution only. No real funds are transferred.</span>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer rounded-lg border border-[#E4E9E2] bg-white px-4 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#153C2C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C291D]"
              >
                Confirm {Number.isFinite(activeAmount) && activeAmount > 0 ? formatCurrency(Math.round(activeAmount)) : ''} Demo Contribution
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
