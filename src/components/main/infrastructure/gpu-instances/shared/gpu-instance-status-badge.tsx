"use client";

import InstanceStatusBadge, {
  type InstanceStatusTone,
} from "@/components/common/instance-status-badge";
import { cn } from "@/utils";
import type { InstanceLifecycleStatus } from "../mock/types";

const toneMap: Record<InstanceLifecycleStatus, InstanceStatusTone | "failed"> = {
  running: "running",
  stopped: "stopped",
  provisioning: "throttling",
  failed: "highLoad",
  starting: "throttling",
  stopping: "throttling",
  restarting: "throttling",
  deleting: "stopped",
};

const transitional: InstanceLifecycleStatus[] = [
  "starting",
  "stopping",
  "restarting",
  "provisioning",
  "deleting",
];

interface GpuInstanceStatusBadgeProps {
  status: InstanceLifecycleStatus;
  label: string;
  className?: string;
}

export default function GpuInstanceStatusBadge({
  status,
  label,
  className,
}: GpuInstanceStatusBadgeProps) {
  const tone = toneMap[status];
  const showSpinner = transitional.includes(status);

  if (tone === "failed") {
    return <InstanceStatusBadge label={label} tone="highLoad" className={className} />;
  }

  if (showSpinner) {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200",
          className,
        )}
        role="status"
        aria-live="polite"
      >
        {label}
      </span>
    );
  }

  return <InstanceStatusBadge label={label} tone={tone} className={className} />;
}
