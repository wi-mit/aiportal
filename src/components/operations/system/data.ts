export type AuditLog = {
  id: string;
  date: Date;
  user: string;
  channel: string;
  event: string;
  description: string;
  partner: string;
};

export type K8sVersion = {
  id: string;
  name: string;
  modifiedAt: string;
  status: "active";
  clusterType: string;
};

export type CloudProvider = "aws" | "azure" | "gcp" | "oci";

export type ProviderCredential = {
  id: string;
  name: string;
  provider: CloudProvider;
  credentialType: string;
  createdAt: Date;
};

const BROWSER = "BROWSER";
const DU_AE = "DeFiTech";

// Newest first, matching the order shown in the Audit Logs screenshot.
export const AUDIT_LOGS: AuditLog[] = [
  {
    id: "log-01",
    date: new Date("2026-11-13T08:24:30Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-02",
    date: new Date("2026-11-13T08:22:31Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-03",
    date: new Date("2026-11-13T08:21:59Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-04",
    date: new Date("2026-11-13T08:17:18Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "BCM license keys listed",
    description: "Successfully listed BCM license keys.",
    partner: DU_AE,
  },
  {
    id: "log-05",
    date: new Date("2026-11-13T05:49:18Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-06",
    date: new Date("2026-11-13T05:48:22Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-07",
    date: new Date("2026-11-13T05:34:31Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-08",
    date: new Date("2026-11-13T05:33:47Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-09",
    date: new Date("2026-11-13T02:45:11Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-10",
    date: new Date("2026-11-12T16:29:44Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  // Older entries to fill the 26-row history shown in the screenshot.
  {
    id: "log-11",
    date: new Date("2026-11-12T12:05:02Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.logout",
    description: "User logout",
    partner: DU_AE,
  },
  {
    id: "log-12",
    date: new Date("2026-11-12T10:41:17Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-13",
    date: new Date("2026-11-12T09:12:55Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-14",
    date: new Date("2026-11-12T07:03:38Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-15",
    date: new Date("2026-11-11T14:22:10Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-16",
    date: new Date("2026-11-11T11:58:46Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "tenant.lifecycle.updated",
    description: "Tenant lifecycle configuration updated",
    partner: DU_AE,
  },
  {
    id: "log-17",
    date: new Date("2026-11-11T08:30:21Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-18",
    date: new Date("2026-11-10T18:47:09Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.logout",
    description: "User logout",
    partner: DU_AE,
  },
  {
    id: "log-19",
    date: new Date("2026-11-10T13:15:33Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-20",
    date: new Date("2026-11-10T09:02:58Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-21",
    date: new Date("2026-11-09T16:40:12Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-22",
    date: new Date("2026-11-09T11:11:26Z"),
    user: "customer1@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-23",
    date: new Date("2026-11-09T07:25:44Z"),
    user: "customer1@defitech.ae",
    channel: BROWSER,
    event: "user.login.failed",
    description: "User login failed",
    partner: DU_AE,
  },
  {
    id: "log-24",
    date: new Date("2026-11-08T12:36:19Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
  {
    id: "log-25",
    date: new Date("2026-11-07T10:19:05Z"),
    user: "customer2@defitech.ae",
    channel: BROWSER,
    event: "user.password.changed",
    description: "User password changed",
    partner: DU_AE,
  },
  {
    id: "log-26",
    date: new Date("2026-11-06T15:52:48Z"),
    user: "tenant1-user@defitech.ae",
    channel: BROWSER,
    event: "user.login.success",
    description: "User login success",
    partner: DU_AE,
  },
];

export const CLUSTER_AKS = "CLUSTER_KUBERNETES_TYPE_AKS";
export const CLUSTER_MKS = "CLUSTER_KUBERNETES_TYPE_MKS";
export const CLUSTER_EKSD = "CLUSTER_KUBERNETES_TYPE_EKSD";

export const CLUSTER_TYPES = [CLUSTER_AKS, CLUSTER_MKS, CLUSTER_EKSD] as const;

export const CLOUD_PROVIDERS = ["aws", "azure", "gcp", "oci"] as const;

export const CREDENTIAL_TYPES = [
  "Access Key",
  "Service Principal",
  "Workload Identity",
  "JSON Key",
] as const;

const LISTED_VERSIONS: K8sVersion[] = [
  { id: "v-eks-1-21-8", name: "v1.21.5-eks-1-21-8", modifiedAt: "2025-05-02T13:34:04.366146Z", status: "active", clusterType: CLUSTER_EKSD },
  { id: "v-1-30", name: "1.30", modifiedAt: "2025-05-02T13:34:04.388407Z", status: "active", clusterType: CLUSTER_AKS },
  { id: "v-1-29", name: "1.29", modifiedAt: "2025-05-02T13:34:04.384995Z", status: "active", clusterType: CLUSTER_AKS },
  { id: "v-1-28", name: "1.28", modifiedAt: "2025-05-02T13:34:04.381846Z", status: "active", clusterType: CLUSTER_AKS },
  { id: "v-1-27", name: "1.27", modifiedAt: "2025-05-02T13:34:04.378756Z", status: "active", clusterType: CLUSTER_AKS },
  { id: "v-1-26", name: "1.26", modifiedAt: "2025-05-02T13:34:04.375662Z", status: "active", clusterType: CLUSTER_AKS },
  { id: "v-1-25", name: "1.25", modifiedAt: "2025-05-02T13:34:04.372801Z", status: "active", clusterType: CLUSTER_AKS },
  { id: "v-1-24", name: "1.24", modifiedAt: "2025-05-02T13:34:04.368459Z", status: "active", clusterType: CLUSTER_AKS },
  { id: "v-1-37-0", name: "v1.37.0", modifiedAt: "2026-10-13T20:58:04.861398Z", status: "active", clusterType: CLUSTER_MKS },
  { id: "v-1-36-0", name: "v1.36.0", modifiedAt: "2026-10-13T20:58:04.800878Z", status: "active", clusterType: CLUSTER_MKS },
];

// Placeholder rows so the table reports the 40 versions shown in the screenshot.
const PLACEHOLDER_VERSIONS: K8sVersion[] = Array.from({ length: 30 }, (_, index) => {
  const minor = 35 - index;
  return {
    id: `v-placeholder-${minor}`,
    name: `v1.${minor}.0`,
    modifiedAt: "2026-10-13T20:58:04.800878Z",
    status: "active",
    clusterType: index % 2 === 0 ? CLUSTER_MKS : CLUSTER_AKS,
  };
});

export const K8S_VERSIONS: K8sVersion[] = [...LISTED_VERSIONS, ...PLACEHOLDER_VERSIONS];

export const PROVIDER_CREDENTIALS: ProviderCredential[] = [];
