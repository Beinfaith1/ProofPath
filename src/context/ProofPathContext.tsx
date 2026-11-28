'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_DEMO_CONTRIBUTIONS,
  INITIAL_PROJECTS,
} from '@/data/projects';
import { deriveProjectStatus } from '@/lib/format';
import { sanitizeImageSrc } from '@/lib/risk';
import {
  ActivityItem,
  ContributionRecord,
  Milestone,
  MilestoneStatus,
  Project,
  ProjectCategory,
} from '@/types/project';

const STORAGE_KEY = 'proofpath_mvp_v2';
const DEFAULT_FOLLOWED = [
  'clean-water-for-goba',
  'solar-classrooms',
  'community-health-point',
];

export interface WalletState {
  connected: boolean;
  provider: 'Phantom' | null;
  address: string | null;
  isSimulated: boolean;
  statusLabel: string;
}

export interface CreateProjectInput {
  title: string;
  category: ProjectCategory;
  location: string;
  shortDescription: string;
  targetAmount: number;
  milestoneCount: number;
  organizer: string;
  coverImage: string;
}

interface PersistedState {
  projects: Project[];
  contributions: ContributionRecord[];
  followedProjectIds: string[];
  activities: ActivityItem[];
}

interface ProofPathContextValue {
  projects: Project[];
  contributions: ContributionRecord[];
  followedProjectIds: string[];
  activities: ActivityItem[];
  wallet: WalletState;
  isHydrated: boolean;
  activeContributeProjectId: string | null;
  isCreateModalOpen: boolean;
  isWalletModalOpen: boolean;
  openContributeModal: (projectId: string) => void;
  closeContributeModal: () => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openWalletModal: () => void;
  closeWalletModal: () => void;
  contributeToProject: (projectId: string, amount: number, paymentMethod: string) => void;
  createProject: (input: CreateProjectInput) => Project;
  toggleFollowProject: (projectId: string) => void;
  updateMilestoneStatus: (
    projectId: string,
    milestoneId: string,
    status: MilestoneStatus
  ) => void;
  recordAIAnalysisActivity: (
    projectId: string,
    projectTitle: string,
    summary: string,
    discrepancyFlagged: boolean
  ) => void;
  resetDemoData: () => void;
  connectWallet: (preferExtension?: boolean) => Promise<{ ok: boolean; message: string }>;
  disconnectWallet: () => void;
}

const ProofPathContext = createContext<ProofPathContextValue | undefined>(undefined);

const INITIAL_WALLET: WalletState = {
  connected: false,
  provider: null,
  address: null,
  isSimulated: true,
  statusLabel: 'Not connected',
};

export function ProofPathProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [contributions, setContributions] = useState<ContributionRecord[]>(
    INITIAL_DEMO_CONTRIBUTIONS
  );
  const [followedProjectIds, setFollowedProjectIds] =
    useState<string[]>(DEFAULT_FOLLOWED);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [wallet, setWallet] = useState<WalletState>(INITIAL_WALLET);
  const [isHydrated, setIsHydrated] = useState(false);

  const [activeContributeProjectId, setActiveContributeProjectId] = useState<string | null>(
    null
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  // Hydrate from localStorage safely after mount to avoid SSR hydration mismatch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
            setProjects(parsed.projects);
          }
          if (Array.isArray(parsed.contributions)) {
            setContributions(parsed.contributions);
          }
          if (Array.isArray(parsed.followedProjectIds)) {
            setFollowedProjectIds(parsed.followedProjectIds);
          }
          if (Array.isArray(parsed.activities)) {
            setActivities(parsed.activities);
          }
        }
      } catch {
        // Ignore corrupted localStorage and fall back to seed data
      } finally {
        setIsHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist demo state (never wallet keys or uploaded receipt images)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: PersistedState = {
        projects,
        contributions,
        followedProjectIds,
        activities,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects, contributions, followedProjectIds, activities, isHydrated]);

  const openContributeModal = (projectId: string) => setActiveContributeProjectId(projectId);
  const closeContributeModal = () => setActiveContributeProjectId(null);
  const openCreateModal = () => setIsCreateModalOpen(true);
  const closeCreateModal = () => setIsCreateModalOpen(false);
  const openWalletModal = () => setIsWalletModalOpen(true);
  const closeWalletModal = () => setIsWalletModalOpen(false);

  const contributeToProject = (projectId: string, amount: number, paymentMethod: string) => {
    const targetProject = projects.find((p) => p.id === projectId);
    if (!targetProject || amount <= 0) return;

    const today = new Date().toISOString().slice(0, 10);

    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== projectId) return project;
        const nextRaised = project.raisedAmount + amount;
        return {
          ...project,
          raisedAmount: nextRaised,
          supporterCount: project.supporterCount + 1,
          status: deriveProjectStatus(nextRaised, project.targetAmount, project.status),
        };
      })
    );

    const record: ContributionRecord = {
      id: `demo-c-${Date.now()}`,
      projectId,
      projectTitle: targetProject.title,
      amount,
      paymentMethod,
      date: today,
      isDemo: true,
    };
    setContributions((prev) => [record, ...prev]);

    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        type: 'contribution',
        projectId,
        projectTitle: targetProject.title,
        title: `Demo contribution recorded ($${amount.toLocaleString()})`,
        description: `Simulated contribution via ${paymentMethod}. No real funds transferred.`,
        timestamp: today,
        origin: 'demo_interaction',
      },
      ...prev,
    ]);
  };

  const createProject = (input: CreateProjectInput): Project => {
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `${slugBase || 'project'}-${Date.now().toString().slice(-4)}`;
    const today = new Date().toISOString().slice(0, 10);

    const count = Math.max(1, Math.min(8, input.milestoneCount));
    const perMilestone = Math.round(input.targetAmount / count);
    const milestones: Milestone[] = Array.from({ length: count }, (_, idx) => {
      const planned = new Date();
      planned.setDate(planned.getDate() + (idx + 1) * 14);
      return {
        id: `${id}-m${idx + 1}`,
        title: `Phase ${idx + 1}: ${
          idx === 0
            ? 'Site Preparation & Procurement'
            : idx === count - 1
              ? 'Final Commissioning & Handover'
              : `Implementation Stage ${idx}`
        }`,
        description: `Scheduled milestone ${idx + 1} of ${count} for ${input.title}.`,
        plannedDate: planned.toISOString().slice(0, 10),
        progress: idx === 0 ? 15 : 0,
        budgetAllocation:
          idx === count - 1
            ? Math.max(0, input.targetAmount - perMilestone * (count - 1))
            : perMilestone,
        status: idx === 0 ? 'In Progress' : 'Planned',
        evidenceStatus: 'Pending submission',
      };
    });

    const newProject: Project = {
      id,
      title: input.title.trim(),
      category: input.category,
      location: input.location.trim(),
      organizer: input.organizer.trim(),
      status: 'Active',
      coverImage: sanitizeImageSrc(input.coverImage),
      shortDescription: input.shortDescription.trim(),
      targetAmount: input.targetAmount,
      raisedAmount: 0,
      reportedSpent: 0,
      supporterCount: 0,
      createdAt: today,
      story: {
        problem: input.shortDescription.trim(),
        solution: `Community-led implementation managed by ${input.organizer.trim()} with ${count} tracked milestones and open evidence reporting.`,
        beneficiaries: `Local residents and community members in ${input.location.trim()}.`,
        expectedImpact: `Transparent milestone-by-milestone delivery backed by receipts and progress documentation.`,
      },
      budgetBreakdown: [
        { category: 'Equipment & Materials', percentage: 45, spentAmount: 0, color: '#153C2C' },
        { category: 'Implementation & Labor', percentage: 25, spentAmount: 0, color: '#2D6A4F' },
        { category: 'Logistics & Transport', percentage: 15, spentAmount: 0, color: '#65B87A' },
        { category: 'Training & Handover', percentage: 10, spentAmount: 0, color: '#95D5B2' },
        { category: 'Maintenance Reserve', percentage: 5, spentAmount: 0, color: '#C7E6D1' },
      ],
      milestones,
      evidence: [],
      updates: [
        {
          id: `${id}-u1`,
          date: today,
          author: input.organizer.trim(),
          title: 'Project published in browser-local demo',
          content:
            'Initial milestone plan and budget allocation published. Saved in your browser localStorage.',
        },
      ],
    };

    setProjects((prev) => [newProject, ...prev]);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        type: 'status',
        projectId: newProject.id,
        projectTitle: newProject.title,
        title: 'Project created (Browser Demo)',
        description: `${newProject.title} in ${newProject.location} added with ${count} milestones.`,
        timestamp: today,
        origin: 'demo_interaction',
      },
      ...prev,
    ]);

    return newProject;
  };

  const toggleFollowProject = (projectId: string) => {
    setFollowedProjectIds((prev) =>
      prev.includes(projectId) ? prev.filter((id) => id !== projectId) : [...prev, projectId]
    );
  };

  const updateMilestoneStatus = (
    projectId: string,
    milestoneId: string,
    status: MilestoneStatus
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    let targetTitle = '';
    let milestoneTitle = '';

    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        targetTitle = proj.title;
        return {
          ...proj,
          milestones: proj.milestones.map((ms) => {
            if (ms.id !== milestoneId) return ms;
            milestoneTitle = ms.title;
            return {
              ...ms,
              status,
              progress:
                status === 'Completed'
                  ? 100
                  : status === 'Planned'
                    ? 0
                    : ms.progress || 50,
              completionDate: status === 'Completed' ? today : ms.completionDate,
            };
          }),
        };
      })
    );

    if (targetTitle && milestoneTitle) {
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          type: 'milestone',
          projectId,
          projectTitle: targetTitle,
          title: `Milestone status updated to ${status}`,
          description: `${milestoneTitle} updated in browser demo session.`,
          timestamp: today,
          origin: 'demo_interaction',
        },
        ...prev,
      ]);
    }
  };

  const recordAIAnalysisActivity = (
    projectId: string,
    projectTitle: string,
    summary: string,
    discrepancyFlagged: boolean
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        type: discrepancyFlagged ? 'discrepancy' : 'ai_review',
        projectId,
        projectTitle,
        title: discrepancyFlagged
          ? 'Potential discrepancy flagged by AI review'
          : 'AI evidence analysis completed',
        description: summary.slice(0, 160),
        timestamp: today,
        origin: 'demo_interaction',
      },
      ...prev,
    ]);
  };

  const resetDemoData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setProjects(INITIAL_PROJECTS);
    setContributions(INITIAL_DEMO_CONTRIBUTIONS);
    setFollowedProjectIds(DEFAULT_FOLLOWED);
    setActivities(INITIAL_ACTIVITIES);
  };

  const connectWallet = async (
    preferExtension = true
  ): Promise<{ ok: boolean; message: string }> => {
    if (preferExtension && typeof window !== 'undefined') {
      const win = window as unknown as {
        solana?: {
          isPhantom?: boolean;
          connect: () => Promise<{ publicKey: { toString: () => string } }>;
          disconnect?: () => Promise<void>;
        };
      };
      if (win.solana?.isPhantom) {
        try {
          const resp = await win.solana.connect();
          const pubkey = resp.publicKey.toString();
          setWallet({
            connected: true,
            provider: 'Phantom',
            address: pubkey,
            isSimulated: false,
            statusLabel: 'Wallet connection only (Read-only public address)',
          });
          return { ok: true, message: 'Connected to Phantom browser extension.' };
        } catch {
          return {
            ok: false,
            message: 'Phantom connection was cancelled. You can use Simulated Demo Wallet instead.',
          };
        }
      }
    }

    setWallet({
      connected: true,
      provider: 'Phantom',
      address: 'Demo7xK9...ProofPath4mQ2',
      isSimulated: true,
      statusLabel: 'Simulated Phantom Session (Demo Mode)',
    });
    return {
      ok: true,
      message: 'Simulated Phantom wallet connected for demo purposes.',
    };
  };

  const disconnectWallet = () => {
    if (typeof window !== 'undefined' && !wallet.isSimulated) {
      const win = window as unknown as { solana?: { disconnect?: () => Promise<void> } };
      win.solana?.disconnect?.().catch(() => {});
    }
    setWallet(INITIAL_WALLET);
  };

  return (
    <ProofPathContext.Provider
      value={{
        projects,
        contributions,
        followedProjectIds,
        activities,
        wallet,
        isHydrated,
        activeContributeProjectId,
        isCreateModalOpen,
        isWalletModalOpen,
        openContributeModal,
        closeContributeModal,
        openCreateModal,
        closeCreateModal,
        openWalletModal,
        closeWalletModal,
        contributeToProject,
        createProject,
        toggleFollowProject,
        updateMilestoneStatus,
        recordAIAnalysisActivity,
        resetDemoData,
        connectWallet,
        disconnectWallet,
      }}
    >
      {children}
    </ProofPathContext.Provider>
  );
}

export function useProofPath() {
  const ctx = useContext(ProofPathContext);
  if (!ctx) {
    throw new Error('useProofPath must be used within a ProofPathProvider');
  }
  return ctx;
}
