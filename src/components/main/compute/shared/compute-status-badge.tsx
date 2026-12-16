"use client";

import InstanceStatusBadge, {
  type InstanceStatusTone,
} from "@/components/common/instance-status-badge";
import { cn } from "@/utils";
import type { ComputeLifecycleStatus } from "../mock/types";

const toneMap: Record<ComputeLifecycleStatus, InstanceStatusTone | "failed"> = {
  RUNNING: "running",
  STOPPED: "stopped",
  PROVISIONING: "throttling",
  FAILED: "highLoad",
  STARTING: "throttling",
  STOPPING: "throttling",
  RESTARTING: "throttling",
  DELETING: "stopped",
};

interface ComputeStatusBadgeProps {
  status: ComputeLifecycleStatus;
  label: string;
  className?: string;
}

export default function ComputeStatusBadge({
  status,
  label,
  className,
}: ComputeStatusBadgeProps) {
  const tone = toneMap[status];
  if (tone === "failed") {
    return <InstanceStatusBadge label={label} tone="highLoad" className={className} />;
  }
  return <InstanceStatusBadge label={label} tone={tone} className={className} />;
}

export function computeStatusTranslationKey(
  status: ComputeLifecycleStatus,
): string {
  const map: Record<ComputeLifecycleStatus, string> = {
    RUNNING: "running",
    STOPPED: "stopped",
    PROVISIONING: "provisioning",
    FAILED: "failed",
    STARTING: "starting",
    STOPPING: "stopping",
    RESTARTING: "restarting",
    DELETING: "deleting",
  };
  return map[status];
}