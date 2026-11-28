'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Menu, Wallet, X } from 'lucide-react';
import { ProofPathLogo } from '@/components/ProofPathLogo';
import { useProofPath } from '@/context/ProofPathContext';

const NAV_LINKS = [
  { href: '/projects', label: 'Discover' },
  { href: '/analyzer', label: 'AI Analyzer' },
  { href: '/how-it-works', label: 'How It Works' },
];

export function Navbar() {
  const pathname = usePathname();
  const { wallet, openWalletModal } = useProofPath();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E9E2] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#153C2C] transition-opacity hover:opacity-90"
        >
          <ProofPathLogo className="h-8 w-8" />
          <span className="text-lg font-semibold tracking-tight text-[#153C2C]">
            ProofPath
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/projects'
                ? pathname.startsWith('/projects')
                : item.href === '/analyzer'
                  ? pathname === '/analyzer'
                  : item.href === '/how-it-works'
                    ? pathname === '/how-it-works'
                    : false;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#153C2C]'
                    : 'text-[#727C74] hover:text-[#202923]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/dashboard"
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
              pathname === '/dashboard'
                ? 'border-[#153C2C] bg-[#E9F4EC] text-[#153C2C]'
                : 'border-[#E4E9E2] bg-white text-[#202923] hover:bg-[#F7F8F5]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 text-[#153C2C]" />
            Dashboard
          </Link>

          <button
            type="button"
            onClick={openWalletModal}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#153C2C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0C291D]"
          >
            <Wallet className="h-4 w-4 text-[#65B87A]" />
            {wallet.connected
              ? `${wallet.address?.slice(0, 6)}...${wallet.address?.slice(-4)}`
              : 'Connect Wallet'}
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E4E9E2] text-[#202923] md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E4E9E2] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
            >
              <LayoutDashboard className="h-4 w-4 text-[#153C2C]" />
              Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openWalletModal();
              }}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#153C2C] px-4 py-2.5 text-sm font-medium text-white"
            >
              <Wallet className="h-4 w-4 text-[#65B87A]" />
              {wallet.connected ? 'Wallet Connected (Demo)' : 'Connect Wallet'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
