"use client";

import SectionCard from "@/components/common/section-card";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { AiActivityEvent } from "../../lib/activity-log";

interface RecentActivityWidgetProps {
  events: AiActivityEvent[];
}

function ActivityTimeline({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-28 items-stretch">
      <div
        className="ms-0.5 w-px shrink-0 self-stretch bg-gray-200 dark:bg-gray-700"
        aria-hidden
      />
      <div className="min-w-0 flex-1 ps-4">{children}</div>
    </div>
  );
}

export default function RecentActivityWidget({ events }: RecentActivityWidgetProps) {
  const t = useTranslations("aiModels.overview");

  return (
    <SectionCard title={t("widgets.recentActivity")} compact>
      {events.length ? (
        <ActivityTimeline>
          <ul className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
            {events.map((event) => (
              <li key={event.id}>
                {event.href ? (
                  <Link
                    href={event.href}
                    className="font-semibold text-brand-500 hover:underline dark:text-brand-200"
                  >
                    {event.title}
                  </Link>
                ) : (
                  <span className="font-semibold text-brand-emphasis">
                    {event.title}
                  </span>
                )}
                <span className="mt-0.5 block text-muted-foreground-xs">
                  {event.resourceName}
                </span>
              </li>
            ))}
          </ul>
        </ActivityTimeline>
      ) : (
        <ActivityTimeline>
          <div className="py-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {t("empty.noActivity")}
            </p>
            <p className="mt-1 text-muted-foreground-xs">
              {t("empty.noActivityHint")}
            </p>
          </div>
        </ActivityTimeline>
      )}
    </SectionCard>
  );
}