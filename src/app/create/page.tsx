'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CreateProjectForm } from '@/components/CreateProjectModal';

export default function CreateProjectPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#727C74] hover:text-[#153C2C]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Discovery
      </Link>

      <div className="mt-6 rounded-2xl border border-[#E4E9E2] bg-white p-6 sm:p-8">
        <span className="inline-flex rounded-md bg-[#E9F4EC] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#153C2C]">
          Session Demo
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202923] sm:text-3xl">
          Start a Community Project
        </h1>
        <p className="mt-1.5 text-sm text-[#727C74]">
          Create a new initiative with milestone tracking. Published projects
          appear immediately in the discovery list for this session.
        </p>

        <div className="mt-6">
          <CreateProjectForm />
        </div>
      </div>
    </div>
  );
}
