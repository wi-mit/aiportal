"use client";

import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { writeJsonStorage } from "../../notebooks/lib/storage";
import { DEFAULT_PARENT_PROJECT_REF, SEED_PROJECTS } from "../mock/seed";
import { loadPersistedProjects, PROJECT_STORAGE_KEY } from "../lib/storage";
import type { NotebookProject } from "../mock/types";
import type { ProjectFormSubmitValues } from "../lib/schema";

function isoNow() {
  return new Date().toISOString();
}

export type CreateWorkspaceInput = ProjectFormSubmitValues;

export type UpdateWorkspaceInput = Omit<ProjectFormSubmitValues, "workspaceName">;

interface ProjectsContextValue {
  projects: NotebookProject[];
  hydrated: boolean;
  refresh: () => void;
  getProject: (id: string) => NotebookProject | undefined;
  createProject: (input: CreateWorkspaceInput) => NotebookProject | null;
  updateProject: (id: string, input: UpdateWorkspaceInput) => { ok: true } | { ok: false; reason: "not_found" };
  deleteProject: (id: string) => { ok: true } | { ok: false; reason: "in_use" | "not_found" };
  isWorkspaceNameTaken: (workspaceName: string, excludeId?: string) => boolean;
  /** @deprecated use isWorkspaceNameTaken */
  isProjectNameTaken: (name: string, excludeId?: string) => boolean;
  notebookCountForProject: (projectId: string, notebookProjectIds: string[]) => number;
  registerProjectUsage: (projectIds: string[]) => void;
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<NotebookProject[]>(SEED_PROJECTS);
  const [hydrated, setHydrated] = useState(false);
  const [inUseIds, setInUseIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setProjects(loadPersistedProjects());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeJsonStorage(PROJECT_STORAGE_KEY, projects);
  }, [hydrated, projects]);

  const refresh = useCallback(() => {
    setProjects(loadPersistedProjects());
  }, []);

  const getProject = useCallback(
    (id: string) => projects.find((p) => p.id === id),
    [projects],
  );

  const isWorkspaceNameTaken = useCallback(
    (workspaceName: string, excludeId?: string) => {
      const normalized = workspaceName.trim().toLowerCase();
      return projects.some(
        (p) => p.id !== excludeId && p.workspaceName.trim().toLowerCase() === normalized,
      );
    },
    [projects],
  );

  const createProject = useCallback(
    (input: CreateWorkspaceInput) => {
      const workspaceName = input.workspaceName.trim().toLowerCase();
      if (!workspaceName || isWorkspaceNameTaken(workspaceName)) {
        return null;
      }
      const now = isoNow();
      const id = `proj-${Date.now().toString(36)}`;
      const record: NotebookProject = {
        id,
        workspaceName,
        displayName: input.displayName,
        description: input.description,
        organizationId: MOCK_ORGANIZATION.id,
        workspaceId: `ws-${workspaceName.replace(/[^a-z0-9-]/g, "-")}`,
        parentProjectRef: DEFAULT_PARENT_PROJECT_REF,
        regionId: "aiportal-dso-dubai",
        status: "active",
        labels: input.labels ?? {},
        annotations: input.annotations ?? {},
        source: "mock",
        createdAt: now,
        updatedAt: now,
      };
      setProjects((current) => [record, ...current]);
      return record;
    },
    [isWorkspaceNameTaken],
  );

  const updateProject = useCallback(
    (id: string, input: UpdateWorkspaceInput) => {
      const exists = projects.some((p) => p.id === id);
      if (!exists) {
        return { ok: false as const, reason: "not_found" as const };
      }
      setProjects((current) =>
        current.map((p) =>
          p.id === id
            ? {
                ...p,
                displayName: input.displayName,
                description: input.description,
                labels: input.labels ?? {},
                annotations: input.annotations ?? {},
                updatedAt: isoNow(),
              }
            : p,
        ),
      );
      return { ok: true as const };
    },
    [projects],
  );

  const deleteProject = useCallback(
    (id: string) => {
      if (inUseIds.has(id)) {
        return { ok: false as const, reason: "in_use" as const };
      }
      const exists = projects.some((p) => p.id === id);
      if (!exists) {
        return { ok: false as const, reason: "not_found" as const };
      }
      setProjects((current) => current.filter((p) => p.id !== id));
      return { ok: true as const };
    },
    [inUseIds, projects],
  );

  const registerProjectUsage = useCallback((projectIds: string[]) => {
    setInUseIds(new Set(projectIds.filter(Boolean)));
  }, []);

  const notebookCountForProject = useCallback(
    (projectId: string, notebookProjectIds: string[]) => {
      return notebookProjectIds.filter((id) => id === projectId).length;
    },
    [],
  );

  const value = useMemo(
    () => ({
      projects,
      hydrated,
      refresh,
      getProject,
      createProject,
      updateProject,
      deleteProject,
      isWorkspaceNameTaken,
      isProjectNameTaken: isWorkspaceNameTaken,
      notebookCountForProject,
      registerProjectUsage,
    }),
    [
      projects,
      hydrated,
      refresh,
      getProject,
      createProject,
      updateProject,
      deleteProject,
      isWorkspaceNameTaken,
      notebookCountForProject,
      registerProjectUsage,
    ],
  );

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export function useProjectsStore() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error("useProjectsStore requires ProjectsProvider");
  }
  return ctx;
}