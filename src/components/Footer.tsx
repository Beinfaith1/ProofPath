import React from 'react';
import Link from 'next/link';
import { ProofPathLogo } from '@/components/ProofPathLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#E4E9E2] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <ProofPathLogo className="h-8 w-8" />
              <span className="text-lg font-semibold tracking-tight text-[#153C2C]">
                ProofPath
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#727C74]">
              AI-assisted transparency for community projects and social-impact
              initiatives. Connecting funding to milestones and verifiable
              progress evidence.
            </p>
            <p className="mt-4 inline-flex items-center rounded-md border border-[#E4E9E2] bg-[#F7F8F5] px-2.5 py-1 text-xs font-medium text-[#727C74]">
              Hackathon MVP · Demo Mode (No real funds transferred)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#202923]">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#727C74]">
                <li>
                  <Link href="/projects" className="hover:text-[#153C2C]">
                    Discover
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="hover:text-[#153C2C]">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-[#153C2C]">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/create" className="hover:text-[#153C2C]">
                    Start a Project
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#202923]">
                Accountability
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#727C74]">
                <li>
                  <Link href="/#transparency" className="hover:text-[#153C2C]">
                    Transparency
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works#verification" className="hover:text-[#153C2C]">
                    Evidence Review
                  </Link>
                </li>
                <li>
                  <Link href="/#about" className="hover:text-[#153C2C]">
                    About
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#202923]">
                Mission
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#727C74]">
                Funding change shouldn&apos;t require blind trust.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E4E9E2] pt-6 text-xs text-[#727C74] sm:flex-row sm:items-center">
          <p>© 2026 ProofPath. All demonstration data is for MVP preview.</p>
          <p>Built for transparent community funding</p>
        </div>
      </div>
    </footer>
  );
}
