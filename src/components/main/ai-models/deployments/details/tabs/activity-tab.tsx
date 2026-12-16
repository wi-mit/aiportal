"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useAiDeploymentsStore } from "../../hooks/use-ai-deployments-store";
import {
  filterDeploymentEvents,
  mergeDeploymentActivityEvents,
} from "../../lib/deployment-lifecycle-events";
import type {
  DeploymentEventCategory,
  ModelDeploymentRecord,
} from "../../mock/types";

type ActivityFilter = "all" | DeploymentEventCategory;

interface ActivityTabProps {
  deployment: ModelDeploymentRecord;
}

const statusColor = {
  success: "success",
  info: "info",
  warning: "warning",
  error: "error",
} as const;

export default function DeploymentActivityTab({ deployment }: ActivityTabProps) {
  const t = useTranslations("aiModels.deployments.details.activity");
  const { activityLog } = useAiDeploymentsStore();
  const [filter, setFilter] = useState<ActivityFilter>("all");

  const events = useMemo(
    () => mergeDeploymentActivityEvents(deployment, activityLog),
    [activityLog, deployment],
  );
  const filtered = useMemo(() => filterDeploymentEvents(events, filter), [events, filter]);

  return (
    <SectionCard title={t("title")} description={t("subtitle")}>
      <Tabs value={filter} onValueChange={(v) => setFilter(v as ActivityFilter)}>
        <TabsList variant="line" className="mb-4 flex flex-wrap gap-1">
          <TabsTrigger value="all">{t("filters.all")}</TabsTrigger>
          <TabsTrigger value="deployment">{t("filters.deployment")}</TabsTrigger>
          <TabsTrigger value="configuration">{t("filters.configuration")}</TabsTrigger>
          <TabsTrigger value="testing">{t("filters.testing")}</TabsTrigger>
          <TabsTrigger value="lifecycle">{t("filters.lifecycle")}</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-gray-200 dark:divide-gray-800">
          {filtered.map((event) => (
            <li key={event.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
                  {event.title}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">{event.description}</p>
                <p className="mt-1 text-muted-foreground-xs">
                  {new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(event.createdAt))}
                </p>
              </div>
              <Badge variant="light" color={statusColor[event.status]} size="sm">
                {t(`status.${event.status}`)}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}