"use client";

import SectionCard from "@/components/common/section-card";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useManagedAiStore } from "../../../hooks/use-managed-ai-store";
import type { ManagedAiEndpoint } from "../../../lib/types";
import { useFormatDateTime } from "../../../shared/status-badges";

interface ActivityTabProps {
  endpoint: ManagedAiEndpoint;
}

export default function ManagedAiEndpointActivityTab({ endpoint }: ActivityTabProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.activity");
  const formatDate = useFormatDateTime();
  const { activityEvents } = useManagedAiStore();

  const events = useMemo(
    () =>
      activityEvents
        .filter((event) => event.endpointId === endpoint.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [activityEvents, endpoint.id],
  );

  return (
    <SectionCard title={t("title")} description={t("subtitle")} className="pb-8">
      {events.length === 0 ? (
        <p className="text-muted-foreground-sm">{t("empty")}</p>
      ) : (
        <ul className="space-y-3">
          {events.map((event) => (
            <li
              key={event.id}
              className="rounded-md border border-gray-200 px-4 py-3 text-sm dark:border-gray-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-brand-emphasis">{t(`types.${event.type}`)}</span>
                <time className="text-muted-foreground-xs">{formatDate(event.createdAt)}</time>
              </div>
              <p className="mt-1 text-muted-foreground-sm">{event.message}</p>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}