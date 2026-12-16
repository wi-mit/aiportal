"use client";

import SectionCard from "@/components/common/section-card";
import { useTranslations } from "next-intl";
import type {
  DeploymentStatus,
  ModelDeploymentRecord,
} from "../../deployments/mock/types";
import DeploymentStatusBadge from "../../deployments/shared/deployment-status-badge";

const STATUS_DOT: Record<DeploymentStatus, string> = {
  running: "bg-brand-cyan-500",
  provisioning: "bg-brand-purple-500",
  failed: "bg-brand-magenta-500",
  stopped: "bg-gray-400",
  cancelled: "bg-gray-400",
  starting: "bg-brand-cyan-400",
  stopping: "bg-brand-purple-400",
  restarting: "bg-brand-purple-400",
  deleting: "bg-brand-magenta-400",
};

interface DeploymentHealthWidgetProps {
  deployments: ModelDeploymentRecord[];
  maxItems?: number;
}

export default function DeploymentHealthWidget({
  deployments,
  maxItems = 6,
}: DeploymentHealthWidgetProps) {
  const t = useTranslations("aiModels.overview");
  const rows = deployments.slice(0, maxItems);

  return (
    <SectionCard title={t("widgets.deploymentHealth")} compact>
      <div className="rounded-md border border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/5">
        {rows.length ? (
          <ul className="divide-y divide-gray-200/80 dark:divide-gray-700/80">
            {rows.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 first:rounded-ss-xl first:rounded-se-xl last:rounded-ee-xl last:rounded-es-xl"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`size-2 shrink-0 rounded-full ${STATUS_DOT[d.status]}`}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-brand-emphasis">
                      {d.displayName ?? d.name}
                    </p>
                    <p className="text-muted-foreground-xs">
                      {t("deploymentRowLabel")}
                    </p>
                  </div>
                </div>
                <DeploymentStatusBadge status={d.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-10 text-center text-muted-foreground-sm">
            {t("empty.noDeployments")}
          </p>
        )}
      </div>
    </SectionCard>
  );
}