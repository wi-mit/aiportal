import type { InstanceStatusTone } from "@/components/common/instance-status-badge";

export type InstanceCategoryTab = "all" | "running" | "highLoad" | "stopped";

export interface ManageInstanceRow {
  id: string;
  status: InstanceStatusTone;
  instanceName: string;
  resources: string;
  computeLoad: number;
  vramLoad: number;
}

export const instanceTabCounts: Record<InstanceCategoryTab, number> = {
  all: 24,
  running: 18,
  highLoad: 2,
  stopped: 4,
};

export const manageInstanceRows: ManageInstanceRow[] = [
  {
    id: "1",
    status: "running",
    instanceName: "llm-inference-03",
    resources: "8 × NVIDIA H100 | 64 vCPU",
    computeLoad: 84,
    vramLoad: 84,
  },
  {
    id: "2",
    status: "highLoad",
    instanceName: "train-cluster-a",
    resources: "8 × NVIDIA H100 | 64 vCPU",
    computeLoad: 96,
    vramLoad: 92,
  },
  {
    id: "3",
    status: "running",
    instanceName: "inference-gw-01",
    resources: "4 × NVIDIA A100 | 32 vCPU",
    computeLoad: 62,
    vramLoad: 58,
  },
  {
    id: "4",
    status: "stopped",
    instanceName: "batch-job-07",
    resources: "2 × NVIDIA L40 | 16 vCPU",
    computeLoad: 0,
    vramLoad: 0,
  },
  {
    id: "5",
    status: "throttling",
    instanceName: "finetune-node-02",
    resources: "4 × NVIDIA H100 | 48 vCPU",
    computeLoad: 88,
    vramLoad: 91,
  },
];
