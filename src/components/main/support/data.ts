import type { SupportTicket } from "./types";

export const SUPPORT_HELPDESK_EMAIL = "gitex@defitech.ae";
export const SUPPORT_TEAM_NAME = "GITEX Support";

export const DUMMY_TICKETS: SupportTicket[] = [
  {
    id: "SUP-1042",
    subjectKey: "gpuProvisioning",
    category: "compute",
    status: "open",
    priority: "high",
    resource: "ai-train-worker-01",
    updatedAt: "2026-11-26T08:12:00.000Z",
  },
  {
    id: "SUP-1038",
    subjectKey: "notebookWorkspace",
    category: "ai",
    status: "inProgress",
    priority: "medium",
    resource: "nb-gitex-lab-04",
    updatedAt: "2026-11-25T14:40:00.000Z",
  },
  {
    id: "SUP-1031",
    subjectKey: "invoiceQuestion",
    category: "billing",
    status: "waiting",
    priority: "low",
    resource: "INV-2026-11",
    updatedAt: "2026-11-24T09:05:00.000Z",
  },
  {
    id: "SUP-1024",
    subjectKey: "objectStorageAcl",
    category: "storage",
    status: "resolved",
    priority: "medium",
    resource: "gitex-datasets",
    updatedAt: "2026-11-20T16:22:00.000Z",
  },
  {
    id: "SUP-1019",
    subjectKey: "entraSignIn",
    category: "identity",
    status: "resolved",
    priority: "low",
    resource: "Intra ID",
    updatedAt: "2026-11-18T11:30:00.000Z",
  },
];
