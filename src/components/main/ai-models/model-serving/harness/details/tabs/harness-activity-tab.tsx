"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import type { HarnessDeploymentRecord, HarnessLifecycleEvent } from "../../mock/types";

export default function HarnessActivityTab({ record }: { record: HarnessDeploymentRecord }) {
  const t = useTranslations("aiModels.modelServing.harness.details.activity");

  const events = useMemo(() => {
    const stored = record.lifecycleEvents ?? [];
    if (stored.length) {
      return stored;
    }
    const derived: HarnessLifecycleEvent[] = [
      {
        id: `har-evt-created-${record.id}`,
        category: "deployment",
        title: "Harness deployment created",
        description: "Configuration saved and provisioning queued.",
        status: "info",
        createdAt: record.createdAt,
      },
    ];
    if (record.status === "running") {
      derived.push({
        id: `har-evt-running-${record.id}`,
        category: "lifecycle",
        title: "Harness marked running",
        description: "Endpoint registered; connectivity checks continue in the background.",
        status: "success",
        createdAt: record.createdAt,
      });
    }
    return derived;
  }, [record]);

  return (
    <SectionCard title={t("title")} description={t("subtitle")}>
      <ul className="divide-y divide-gray-200 dark:divide-gray-800">
        {events.map((event) => (
          <li key={event.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{event.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground-sm">{event.description}</p>
              <p className="mt-1 text-muted-foreground-xs">
                {new Intl.DateTimeFormat(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(event.createdAt))}
              </p>
            </div>
            <Badge variant="light" color={event.status === "error" ? "error" : event.status === "warning" ? "warning" : "success"} size="sm">
              {event.status}
            </Badge>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}