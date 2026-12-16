import { NOTEBOOK_ORG_ID } from "../../notebooks/mock/catalog";
import {
  DEMO_COMPARTMENT_DISPLAY,
  DEMO_COMPARTMENT_ID,
  DEMO_REGION_ID,
} from "@/lib/demo-tenancy";
import type { NotebookProject } from "./types";

export const DEFAULT_PARENT_PROJECT_REF = "defaultproject";

export const SEED_PROJECTS: NotebookProject[] = [
  {
    id: DEMO_COMPARTMENT_ID,
    workspaceName: "gitex-ws",
    displayName: DEMO_COMPARTMENT_DISPLAY,
    description: "GITEX production compartment for GPU, compute, notebooks, and storage.",
    organizationId: NOTEBOOK_ORG_ID,
    workspaceId: "ws-gitex-prod",
    parentProjectRef: DEFAULT_PARENT_PROJECT_REF,
    regionId: DEMO_REGION_ID,
    status: "active",
    labels: { environment: "production", event: "gitex" },
    annotations: {
      description: "Primary GITEX production compartment",
    },
    source: "mock",
    createdAt: "2026-01-12T10:00:00.000Z",
    updatedAt: "2026-03-01T08:00:00.000Z",
  },
];