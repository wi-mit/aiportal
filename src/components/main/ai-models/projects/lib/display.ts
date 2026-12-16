import type { NotebookProject } from "../mock/types";

export function projectPrimaryLabel(project: NotebookProject) {
  const display = project.displayName?.trim();
  if (display) {
    return display;
  }
  const legacy = project.name?.trim();
  if (legacy && legacy.toLowerCase() !== project.workspaceName.toLowerCase()) {
    return legacy;
  }
  return project.workspaceName;
}

export function projectMatchesSearch(project: NotebookProject, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  const parts = [
    project.workspaceName,
    project.displayName,
    project.name,
    project.description,
    ...Object.keys(project.labels),
    ...Object.values(project.labels),
    ...Object.keys(project.annotations),
    ...Object.values(project.annotations),
  ];
  return parts.some((part) => part?.toLowerCase().includes(q));
}