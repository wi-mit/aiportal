"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";

export type InstanceStatusTone =
  | "running"
  | "highLoad"
  | "stopped"
  | "throttling";

const toneMap: Record<
  InstanceStatusTone,
  { color: "operational" | "warning" | "gray" | "error"; dot: string }
> = {
  running: { color: "operational", dot: "bg-brand-magenta-500" },
  highLoad: { color: "warning", dot: "bg-brand-purple-500" },
  stopped: { color: "gray", dot: "bg-gray-400" },
  throttling: { color: "error", dot: "bg-brand-magenta-500" },
};

interface InstanceStatusBadgeProps {
  label: string;
  tone: InstanceStatusTone;
  className?: string;
}

export default function InstanceStatusBadge({
  label,
  tone,
  className,
}: InstanceStatusBadgeProps) {
  const { color, dot } = toneMap[tone];

  return (
    <Badge
      variant="light"
      color={color}
      size="sm"
      className={cn("rounded-full px-2.5", className)}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", dot)} aria-hidden />
      {label}
    </Badge>
  );
}
