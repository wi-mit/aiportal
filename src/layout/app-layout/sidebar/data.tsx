import {
  BrainIcon,
  ChipIcon,
  InfoCircleIcon,
  PageIcon,
  FolderKanbanIcon,
  GearIcon,
  LayoutGridIcon,
  ReceiptIcon,
  ServerStackIcon,
  UserCircleIcon,
} from "@/icons";
import type { NavItem } from "./types";
import { buildOperationsPathKeys } from "./operations-paths";
import { isSidebarNavItemVisible } from "./nav-visibility";

const consoleIcon = "size-6";

export const operationsItems: NavItem[] = [
  {
    icon: <UserCircleIcon className={consoleIcon} />,
    key: "userProfile",
    path: "/profile",
  },
  {
    icon: <FolderKanbanIcon className={consoleIcon} />,
    key: "compartments",
    path: "/ai-models/projects",
  },
  {
    icon: <ReceiptIcon className={consoleIcon} />,
    key: "consoleBilling",
    path: "/billing",
    subItems: [
      { key: "billingOverview", path: "/billing" },
      { key: "billingCostUsage", path: "/billing/cost-usage" },
      { key: "billingRates", path: "/billing/rates" },
      { key: "billingBudgets", path: "/billing/budgets" },
      { key: "billingInvoices", path: "/billing/invoices" },
      { key: "billingSettings", path: "/billing/settings" },
    ],
  },
  {
    icon: <GearIcon className={consoleIcon} />,
    key: "consoleConfiguration",
    subItems: [
      { key: "consoleGeneralSettings", path: "/configuration/general-settings" },
      { key: "consoleApprovalRequests", path: "/configuration/approval-requests" },
      { key: "consoleTenantLifecycle", path: "/configuration/tenant-lifecycle" },
      { key: "consoleUserManagement", path: "/configuration/user-management" },
      { key: "consoleRoleManagement", path: "/configuration/role-management" },
      {
        key: "consoleSystem",
        path: "/configuration/system",
        subItems: [
          { key: "auditLogs", path: "/configuration/system/audit-logs" },
          { key: "smtp", path: "/configuration/system/smtp" },
          {
            key: "kubernetesSettings",
            path: "/configuration/system/kubernetes-settings",
          },
        ],
      },
    ],
  },
];

export const operationsPathKeys = buildOperationsPathKeys(operationsItems);

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "infrastructureOverview",
    path: "/",
  },
  {
    icon: <ChipIcon className="size-6" />,
    key: "elasticCompute",
    subItems: [
      { key: "computeInstances", path: "/compute/instances" },
      { key: "elasticComputeStorageSeparator", separator: true },
      {
        key: "storageManagement",
        path: "/storage/file-systems",
        subItems: [{ key: "fileSystem", path: "/storage/file-systems" }],
      },
      { key: "network", path: "/infrastructure/network" },
    ],
  },
  {
    icon: <BrainIcon className="size-6" />,
    key: "aiModels",
    subItems: [
      { key: "aiDashboard", path: "/ai-models/overview" },
      { key: "modelService", path: "/ai-models/deployments" },
      { key: "modelServing", path: "/ai-models/agentic-harness" },
      { key: "notebooks", path: "/ai-models/notebooks" },
      { key: "mlService", path: "/infrastructure/ml-service" },
      { key: "aiTokenUsage", path: "/ai-models/usage" },
    ],
  },
  {
    icon: <ServerStackIcon className="size-6" />,
    key: "managedAi",
    path: "/ai-models/managed-ai",
  },
];

/** Filtered copy for sidebar render; full `navItems` kept for config and direct URLs. */
export const visibleNavItems = navItems.filter((item) =>
  isSidebarNavItemVisible(item.key),
);

export const othersItems: NavItem[] = [];

export const supportItems: NavItem[] = [
  {
    icon: <InfoCircleIcon className={consoleIcon} />,
    key: "help",
    subItems: [
      { key: "chat", path: "/support/chat" },
      { key: "supportMenu", path: "/support" },
      { key: "docs", path: "/docs" },
    ],
  },
  {
    icon: <PageIcon className={consoleIcon} />,
    key: "faq",
    path: "/faq",
  },
];
