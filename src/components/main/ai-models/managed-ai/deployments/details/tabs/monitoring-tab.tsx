"use client";

import SectionCard from "@/components/common/section-card";
import AiMetricCard from "@/components/main/ai-models/shared/ai-metric-card";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useManagedAiStore } from "../../../hooks/use-managed-ai-store";
import type { ManagedAiEndpoint } from "../../../lib/types";
import { useFormatDateTime } from "../../../shared/status-badges";

interface MonitoringTabProps {
  endpoint: ManagedAiEndpoint;
}

export default function ManagedAiEndpointMonitoringTab({ endpoint }: MonitoringTabProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.monitoring");
  const formatDate = useFormatDateTime();
  const { activityEvents, liveReportSessions } = useManagedAiStore();

  const stats = useMemo(() => {
    const events = activityEvents.filter((event) => event.endpointId === endpoint.id);
    const successes = events.filter((event) => event.type === "test_succeeded").length;
    const failures = events.filter((event) => event.type === "test_failed").length;
    const attempts = successes + failures;
    const errorRate = attempts === 0 ? 0 : Math.round((failures / attempts) * 100);
    const sessions = liveReportSessions[endpoint.workloadId] ?? [];
    const playgroundTurns = sessions
      .filter((session) => session.endpointId === endpoint.id)
      .flatMap((session) => session.turns);
    return {
      successes,
      failures,
      errorRate,
      recentTurn: playgroundTurns[playgroundTurns.length - 1],
      eventCount: events.length,
    };
  }, [activityEvents, endpoint.id, endpoint.workloadId, liveReportSessions]);

  return (
    <div className="space-y-6 pb-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AiMetricCard label={t("totalInteractions")} value={String(endpoint.interactions)} />
        <AiMetricCard label={t("successful")} value={String(stats.successes)} />
        <AiMetricCard label={t("errorRate")} value={`${stats.errorRate}%`} />
        <AiMetricCard
          label={t("lastActivity")}
          value={formatDate(endpoint.lastActivityAt ?? endpoint.createdAt)}
        />
      </div>
      <SectionCard title={t("recentTitle")} description={t("recentSubtitle")}>
        {stats.recentTurn ? (
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground-xs">
              {formatDate(stats.recentTurn.time)} · {t("turn", { n: stats.recentTurn.turn })}
            </p>
            <p className="font-medium text-brand-emphasis">{stats.recentTurn.question}</p>
            <p className="text-muted-foreground-sm line-clamp-4">{stats.recentTurn.answer}</p>
          </div>
        ) : (
          <p className="text-muted-foreground-sm">{t("noActivity")}</p>
        )}
      </SectionCard>
    </div>
  );
}