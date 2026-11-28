'use client';

import React, { useMemo, useState } from 'react';
import { PlusCircle, Search, SlidersHorizontal } from 'lucide-react';
import { PROJECT_CATEGORIES } from '@/data/projects';
import { useProofPath } from '@/context/ProofPathContext';
import { calculateProgress } from '@/lib/format';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectCategory, ProjectStatus } from '@/types/project';

type SortOption = 'most-funded' | 'recently-added' | 'funding-progress';

export default function ProjectsPage() {
  const { projects, openCreateModal } = useProofPath();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | ProjectStatus>('All');
  const [sortBy, setSortBy] = useState<SortOption>('most-funded');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = projects.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      const matchesStatus =
        selectedStatus === 'All' || p.status === selectedStatus;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.organizer.toLowerCase().includes(q);
      return matchesCategory && matchesStatus && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'most-funded') return b.raisedAmount - a.raisedAmount;
      if (sortBy === 'recently-added') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return (
        calculateProgress(b.raisedAmount, b.targetAmount) -
        calculateProgress(a.raisedAmount, a.targetAmount)
      );
    });
  }, [projects, searchQuery, selectedCategory, selectedStatus, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSortBy('most-funded');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E9E2] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153C2C]">
            Project Discovery
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#202923] sm:text-4xl">
            Community initiatives
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#727C74] sm:text-base">
            Explore active community projects, inspect milestone budgets, and
            track real-world progress evidence.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#153C2C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0C291D]"
        >
          <PlusCircle className="h-4 w-4 text-[#65B87A]" />
          Create Project
        </button>
      </div>

      {/* Controls Bar */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727C74]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by project name, location, or organizer..."
              aria-label="Search projects"
              className="w-full rounded-lg border border-[#E4E9E2] bg-white py-2.5 pl-10 pr-4 text-sm text-[#202923] placeholder:text-[#727C74] focus:border-[#153C2C] focus:outline-none"
            />
          </div>

          {/* Status & Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#727C74]" />
              <select
                aria-label="Filter by status"
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as 'All' | ProjectStatus)
                }
                className="cursor-pointer rounded-lg border border-[#E4E9E2] bg-white px-3 py-2.5 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Near Goal">Near Goal</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="cursor-pointer rounded-lg border border-[#E4E9E2] bg-white px-3 py-2.5 text-sm text-[#202923] focus:border-[#153C2C] focus:outline-none"
            >
              <option value="most-funded">Sort: Most funded</option>
              <option value="recently-added">Sort: Recently added</option>
              <option value="funding-progress">Sort: Funding progress</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {PROJECT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#153C2C] bg-[#153C2C] text-white'
                    : 'border-[#E4E9E2] bg-white text-[#727C74] hover:border-[#153C2C]/40 hover:text-[#202923]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-[#727C74]">
        <span>
          Showing <strong className="text-[#202923]">{filteredProjects.length}</strong> of{' '}
          {projects.length} projects
        </span>
        {(searchQuery || selectedCategory !== 'All' || selectedStatus !== 'All') && (
          <button
            type="button"
            onClick={resetFilters}
            className="cursor-pointer font-semibold text-[#153C2C] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filteredProjects.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-[#E4E9E2] bg-white p-12 text-center">
          <p className="text-base font-semibold text-[#202923]">
            No projects match your current filters
          </p>
          <p className="mt-1 text-sm text-[#727C74]">
            Try clearing your search query or selecting a different category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 cursor-pointer rounded-lg bg-[#153C2C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C291D]"
          >
            Show all projects
          </button>
        </div>
      )}
    </div>
  );
}
