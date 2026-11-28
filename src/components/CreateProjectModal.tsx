'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, PlusCircle, X } from 'lucide-react';
import { COVER_IMAGE_PRESETS, PROJECT_CATEGORIES } from '@/data/projects';
import { useProofPath } from '@/context/ProofPathContext';
import { Project, ProjectCategory } from '@/types/project';

const CATEGORIES = PROJECT_CATEGORIES.filter(
  (c): c is ProjectCategory => c !== 'All'
);

export function CreateProjectForm({
  onSuccess,
  onCancel,
}: {
  onSuccess?: (project: Project) => void;
  onCancel?: () => void;
}) {
  const { createProject } = useProofPath();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Water & Sanitation');
  const [location, setLocation] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [targetAmount, setTargetAmount] = useState('10000');
  const [milestoneCount, setMilestoneCount] = useState('4');
  const [coverImage, setCoverImage] = useState(COVER_IMAGE_PRESETS[0].url);
  const [shortDescription, setShortDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdProject, setCreatedProject] = useState<Project | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 3) next.title = 'Project name must be at least 3 characters.';
    if (location.trim().length < 2) next.location = 'Please enter a city or region.';
    if (organizer.trim().length < 2) next.organizer = 'Organizer name is required.';
    if (shortDescription.trim().length < 15) {
      next.shortDescription = 'Please provide a description of at least 15 characters.';
    }
    const target = Number(targetAmount);
    if (!Number.isFinite(target) || target < 100) {
      next.targetAmount = 'Funding target must be at least $100.';
    }
    const milestones = Number(milestoneCount);
    if (!Number.isInteger(milestones) || milestones < 1 || milestones > 8) {
      next.milestoneCount = 'Milestones must be between 1 and 8.';
    }
    if (!coverImage.trim()) {
      next.coverImage = 'Please select or enter a cover image URL.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const project = createProject({
      title,
      category,
      location,
      organizer,
      targetAmount: Math.round(Number(targetAmount)),
      milestoneCount: Number(milestoneCount),
      coverImage,
      shortDescription,
    });

    setCreatedProject(project);
    onSuccess?.(project);
  };

  if (createdProject) {
    return (
      <div className="rounded-xl border border-[#E4E9E2] bg-[#F7F8F5] p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F4EC] text-[#153C2C]">
          <CheckCircle2 className="h-7 w-7 text-[#65B87A]" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-[#202923]">
          Project Published in Demo Session
        </h3>
        <p className="mt-1.5 text-sm text-[#727C74]">
          <span className="font-medium text-[#202923]">{createdProject.title}</span> is now
          live in the project discovery list with {createdProject.milestones.length} tracked
          milestones.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/projects/${createdProject.id}`}
            onClick={onCancel}
            className="rounded-lg bg-[#153C2C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0C291D]"
          >
            View Project Page
          </Link>
          <Link
            href="/projects"
            onClick={onCancel}
            className="rounded-lg border border-[#E4E9E2] bg-white px-4 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
          >
            Browse Discovery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-[#202923]">
            Project name
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Clean Water for Gondar"
            className="mt-1.5 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
          />
          {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#202923]">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProjectCategory)}
            className="mt-1.5 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#202923]">Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Gondar, Ethiopia"
            className="mt-1.5 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
          />
          {errors.location && (
            <p className="mt-1 text-xs text-red-700">{errors.location}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#202923]">
            Organizer name
          </label>
          <input
            type="text"
            value={organizer}
            onChange={(e) => setOrganizer(e.target.value)}
            placeholder="e.g., Gondar Community Trust"
            className="mt-1.5 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
          />
          {errors.organizer && (
            <p className="mt-1 text-xs text-red-700">{errors.organizer}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#202923]">
            Funding target (USD)
          </label>
          <input
            type="number"
            min={100}
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
          />
          {errors.targetAmount && (
            <p className="mt-1 text-xs text-red-700">{errors.targetAmount}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#202923]">
            Number of milestones (1–8)
          </label>
          <input
            type="number"
            min={1}
            max={8}
            value={milestoneCount}
            onChange={(e) => setMilestoneCount(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
          />
          {errors.milestoneCount && (
            <p className="mt-1 text-xs text-red-700">{errors.milestoneCount}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#202923]">
          Cover image URL (or select preset)
        </label>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {COVER_IMAGE_PRESETS.slice(0, 4).map((preset) => (
            <button
              key={preset.url}
              type="button"
              onClick={() => setCoverImage(preset.url)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium ${
                coverImage === preset.url
                  ? 'border-[#153C2C] bg-[#E9F4EC] text-[#153C2C]'
                  : 'border-[#E4E9E2] bg-white text-[#727C74] hover:text-[#202923]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={coverImage}
          onChange={(e) => setCoverImage(e.target.value)}
          placeholder="/images/project-water.jpg"
          className="mt-2 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
        />
        {errors.coverImage && (
          <p className="mt-1 text-xs text-red-700">{errors.coverImage}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-[#202923]">
          Project description
        </label>
        <textarea
          rows={3}
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Describe the community need, planned solution, and measurable impact..."
          className="mt-1.5 w-full rounded-lg border border-[#E4E9E2] bg-white px-3.5 py-2 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
        />
        {errors.shortDescription && (
          <p className="mt-1 text-xs text-red-700">{errors.shortDescription}</p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-lg border border-[#E4E9E2] bg-white px-4 py-2.5 text-sm font-medium text-[#202923] hover:bg-[#F7F8F5]"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#153C2C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0C291D]"
        >
          <PlusCircle className="h-4 w-4 text-[#65B87A]" />
          Publish Project (Demo)
        </button>
      </div>
    </form>
  );
}

export function CreateProjectModal() {
  const { isCreateModalOpen, closeCreateModal } = useProofPath();
  if (!isCreateModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C291D]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-project-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E9E2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E4E9E2] px-6 py-4">
          <div>
            <span className="inline-flex rounded-md bg-[#E9F4EC] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#153C2C]">
              Session Demo
            </span>
            <h2
              id="create-project-title"
              className="mt-1 text-lg font-semibold text-[#202923]"
            >
              Create Community Project
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCreateModal}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#727C74] hover:bg-[#F7F8F5]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <CreateProjectForm onCancel={closeCreateModal} />
        </div>
      </div>
    </div>
  );
}
