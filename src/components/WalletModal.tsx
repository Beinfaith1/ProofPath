'use client';

import React, { useState } from 'react';
import { CheckCircle2, Info, LogOut, ShieldAlert, Wallet, X } from 'lucide-react';
import { useProofPath } from '@/context/ProofPathContext';

export function WalletModal() {
  const {
    wallet,
    isWalletModalOpen,
    closeWalletModal,
    connectWallet,
    disconnectWallet,
  } = useProofPath();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isWalletModalOpen) return null;

  const hasPhantomExt =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { solana?: { isPhantom?: boolean } }).solana?.isPhantom);

  const handleConnect = async (preferExtension: boolean) => {
    setLoading(true);
    setFeedback(null);
    const res = await connectWallet(preferExtension);
    setLoading(false);
    setFeedback(res.message);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C291D]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E4E9E2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E4E9E2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9F4EC] text-[#153C2C]">
              <Wallet className="h-4 w-4" />
            </div>
            <h2 id="wallet-modal-title" className="text-base font-semibold text-[#202923]">
              Wallet Connection
            </h2>
          </div>
          <button
            type="button"
            onClick={closeWalletModal}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#727C74] hover:bg-[#F7F8F5]"
            aria-label="Close wallet dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {wallet.connected ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#65B87A]/50 bg-[#E9F4EC]/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#153C2C]">
                    <CheckCircle2 className="h-4 w-4 text-[#65B87A]" />
                    {wallet.provider} Connected
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#153C2C]">
                    {wallet.isSimulated ? 'Simulated' : 'Browser Extension'}
                  </span>
                </div>
                <p className="mt-2 font-mono text-sm font-medium text-[#202923] break-all">
                  {wallet.address}
                </p>
                <p className="mt-1 text-xs text-[#727C74]">{wallet.statusLabel}</p>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-3 text-xs text-[#727C74]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
                <span>
                  ProofPath MVP does not display fake token balances or submit
                  on-chain transactions.
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  disconnectWallet();
                  setFeedback('Wallet disconnected.');
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4E9E2] bg-white px-4 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
              >
                <LogOut className="h-4 w-4" />
                Disconnect Wallet
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-[#727C74]">
                Connect Phantom as your primary wallet identity for tracking
                demonstration contributions.
              </p>

              {hasPhantomExt && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleConnect(true)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#153C2C] bg-[#153C2C] px-4 py-3.5 text-left text-white transition-colors hover:bg-[#0C291D]"
                >
                  <div>
                    <p className="text-sm font-semibold">Phantom Browser Extension</p>
                    <p className="text-xs text-[#E9F4EC]/80">
                      Detected in your browser · Read-only address connect
                    </p>
                  </div>
                  <span className="rounded-md bg-[#65B87A] px-2 py-0.5 text-xs font-semibold text-[#0C291D]">
                    Detected
                  </span>
                </button>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={() => handleConnect(false)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#E4E9E2] bg-white px-4 py-3.5 text-left transition-colors hover:border-[#153C2C] hover:bg-[#F7F8F5]"
              >
                <div>
                  <p className="text-sm font-semibold text-[#202923]">
                    Phantom (Simulated Demo Session)
                  </p>
                  <p className="text-xs text-[#727C74]">
                    {hasPhantomExt
                      ? 'Use simulated session without extension prompt'
                      : 'Phantom extension not detected · Safe demo simulation'}
                  </p>
                </div>
                <span className="rounded-md bg-[#E9F4EC] px-2 py-0.5 text-xs font-semibold text-[#153C2C]">
                  Demo
                </span>
              </button>

              <div className="flex items-start gap-2 rounded-lg border border-[#E4E9E2] bg-[#F7F8F5] p-3 text-xs text-[#727C74]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#153C2C]" />
                <span>
                  Simulated connection states are clearly labeled. No real
                  blockchain transactions or balances are used.
                </span>
              </div>
            </div>
          )}

          {feedback && (
            <p className="mt-3 text-xs font-medium text-[#153C2C]">{feedback}</p>
          )}
        </div>
      </div>
    </div>
  );
}
