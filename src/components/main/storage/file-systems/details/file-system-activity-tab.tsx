"use client";

import SectionCard from "@/components/common/section-card";
import { useFormatter, useTranslations } from "next-intl";
import type { FileSystemRecord } from "../mock/types";

export default function FileSystemActivityTab({ record }: { record: FileSystemRecord }) {
  const t = useTranslations("fileSystems.details");
  const format = useFormatter();

  return (
    <SectionCard title={t("overview.recentActivity")}>
      {record.activity.length ? (
        <ul className="space-y-3">
          {record.activity.map((evt) => (
            <li
              key={evt.id}
              className="rounded-md border border-gray-200 px-4 py-3 dark:border-gray-800"
            >
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{evt.summary}</p>
              <p className="text-muted-foreground-xs">
                {format.dateTime(new Date(evt.timestamp), {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </p>
              {evt.detail ? <p className="mt-1 text-muted-foreground-sm">{evt.detail}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground-sm">{t("overview.noActivity")}</p>
      )}
    </SectionCard>
  );
}