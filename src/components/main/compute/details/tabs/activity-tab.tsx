"use client";

import SectionCard from "@/components/common/section-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { ComputeInstanceRecord } from "../../mock/types";

const ALL = "all" as const;

interface ActivityTabProps {
  record: ComputeInstanceRecord;
}

export default function ActivityTab({ record }: ActivityTabProps) {
  const t = useTranslations("compute.details.activity");
  const [typeFilter, setTypeFilter] = useState<string>(ALL);

  const events = useMemo(() => {
    const list = [...record.activity].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
    if (typeFilter === ALL) {
      return list;
    }
    return list.filter((e) => e.type === typeFilter);
  }, [record.activity, typeFilter]);

  const types = useMemo(() => {
    const set = new Set(record.activity.map((e) => e.type));
    return [...set];
  }, [record.activity]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={typeFilter}
          onValueChange={(v) => setTypeFilter(v ?? ALL)}
        >
          <SelectTrigger size="sm" className="w-44 shrink-0">
            <SelectValue placeholder={t("filter")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("categories.all")}</SelectItem>
            {types.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <SectionCard title={t("timeline.title")} description={t("timeline.description")}>
        {events.length ? (
          <ul className="relative space-y-0 border-s-2 border-gray-200 ps-4 dark:border-gray-700">
            {events.map((event) => (
              <li key={event.id} className="relative pb-6 last:pb-0">
                <span
                  className="absolute -start-[1.3rem] top-1 size-2.5 rounded-full bg-brand-500 ring-4 ring-white dark:ring-gray-900"
                  aria-hidden
                />
                <p className="text-xs text-muted-foreground-xs">
                  {new Date(event.timestamp).toLocaleString()}
                </p>
                <p className="mt-0.5 text-sm font-medium text-brand-emphasis">{event.summary}</p>
                {event.detail ? (
                  <p className="mt-1 text-sm text-muted-foreground-sm">{event.detail}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground-sm">{t("timeline.empty")}</p>
        )}
      </SectionCard>
    </div>
  );
}