"use client";

import type { StorageActivityEvent } from "../mock/types";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";

interface StorageActivityTimelineProps {
  events: StorageActivityEvent[];
  resourceId?: string;
  resourceType?: StorageActivityEvent["resourceType"];
  className?: string;
}

export default function StorageActivityTimeline({
  events,
  resourceId,
  resourceType,
  className,
}: StorageActivityTimelineProps) {
  const t = useTranslations("storage.activity");
  const format = useFormatter();
  const rows = events.filter((e) => {
    if (resourceId && e.resourceId !== resourceId) {
      return false;
    }
    if (resourceType && e.resourceType !== resourceType) {
      return false;
    }
    return true;
  });

  if (!rows.length) {
    return (
      <p className="text-muted-foreground-sm text-sm">{t("empty")}</p>
    );
  }

  return (
    <ol className={cn("space-y-4", className)}>
      {rows.map((event) => (
        <li key={event.id} className="relative ps-6">
          <span
            className="absolute start-0 top-1.5 size-2 rounded-full bg-brand-500"
            aria-hidden
          />
          <p className="text-sm font-medium text-foreground">{event.message}</p>
          <p className="text-muted-foreground-xs text-xs">
            {format.dateTime(new Date(event.timestamp), {
              dateStyle: "medium",
              timeStyle: "short",
            })}
            {" · "}
            {t(`status.${event.status}`)}
          </p>
        </li>
      ))}
    </ol>
  );
}