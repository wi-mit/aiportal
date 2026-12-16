"use client";

import type { ReactNode } from "react";
import type { RunStatus } from "../../lib/types";
import { RunStatusBadge, useFormatDateTime } from "../../shared/status-badges";

interface LifecycleStageCardProps {
  title: string;
  description: string;
  status: RunStatus;
  lastActivity?: string;
  runId?: string;
  runIdLabel: string;
  lastActivityLabel: string;
  extra?: ReactNode;
  hint?: string;
  actions: ReactNode;
}

export default function LifecycleStageCard({
  title,
  description,
  status,
  lastActivity,
  runId,
  runIdLabel,
  lastActivityLabel,
  extra,
  hint,
  actions,
}: LifecycleStageCardProps) {
  const formatDate = useFormatDateTime();
  return (
    <div className="flex h-full flex-col rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-gray-800 dark:text-white/90">{title}</h4>
        <RunStatusBadge status={status} />
      </div>
      <p className="mt-1 text-muted-foreground-xs">{description}</p>
      <dl className="mt-3 space-y-1 text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{lastActivityLabel}</dt>
          <dd className="text-gray-800 dark:text-white/90">{formatDate(lastActivity)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{runIdLabel}</dt>
          <dd className="break-all text-end text-gray-800 dark:text-white/90">{runId ?? "—"}</dd>
        </div>
      </dl>
      {extra ? <div className="mt-3">{extra}</div> : null}
      <div className="mt-auto pt-4">
        {hint ? <p className="mb-2 text-muted-foreground-xs">{hint}</p> : null}
        <div className="flex flex-wrap gap-2">{actions}</div>
      </div>
    </div>
  );
}
