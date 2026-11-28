'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import {
  calculateProgress,
  formatCurrency,
  getCompletedMilestonesCount,
} from '@/lib/format';
import { calculateProjectRisk } from '@/lib/risk';
import { Project } from '@/types/project';

export function ProjectCard({ project }: { project: Project }) {
  const [imgSrc, setImgSrc] = useState(project.coverImage);
  const progress = calculateProgress(project.raisedAmount, project.targetAmount);
  const completedMilestones = getCompletedMilestonesCount(project.milestones);
  const totalMilestones = project.milestones.length;
  const risk = calculateProjectRisk(project);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E4E9E2] bg-white transition-all duration-200 hover:border-[#65B87A]/70 hover:shadow-sm">
      <Link
        href={`/projects/${project.id}`}
        className="relative block aspect-[16/10] overflow-hidden bg-[#E9F4EC]"
      >
        <img
          src={imgSrc}
          alt={project.title}
          onError={() => setImgSrc('/images/project-water.jpg')}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium text-[#153C2C] shadow-xs backdrop-blur-xs">
            {project.category}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <span
            className={`rounded-md px-2.5 py-1 text-xs font-semibold backdrop-blur-xs ${
              risk.level === 'LOW'
                ? 'bg-[#E9F4EC]/95 text-[#153C2C]'
                : risk.level === 'MODERATE'
                  ? 'bg-amber-50/95 text-amber-800'
                  : risk.level === 'HIGH'
                    ? 'bg-red-50/95 text-red-800'
                    : 'bg-white/95 text-[#727C74]'
            }`}
          >
            Risk: {risk.level}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#727C74]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#65B87A]" />
            {project.location}
          </span>
          <span className="font-mono text-[11px]">{project.status}</span>
        </div>

        <Link href={`/projects/${project.id}`} className="mt-1.5">
          <h3 className="text-lg font-semibold tracking-tight text-[#202923] transition-colors group-hover:text-[#153C2C]">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#727C74]">
          {project.shortDescription}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between text-sm">
            <div>
              <span className="font-mono font-semibold text-[#202923]">
                {formatCurrency(project.raisedAmount)}
              </span>{' '}
              <span className="text-xs text-[#727C74]">
                of {formatCurrency(project.targetAmount)}
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-[#153C2C]">
              {progress}%
            </span>
          </div>

          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E9F4EC]">
            <div
              className="h-full rounded-full bg-[#153C2C] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-[#E4E9E2] pt-3.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#727C74]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#65B87A]" />
              <span>
                {completedMilestones} of {totalMilestones} milestones
              </span>
            </div>

            <Link
              href={`/projects/${project.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#153C2C] hover:text-[#0C291D]"
            >
              Inspect
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
