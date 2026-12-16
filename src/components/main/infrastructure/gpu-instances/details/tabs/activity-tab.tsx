"use client";

import SectionCard from "@/components/common/section-card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { GpuInstanceRecord, InstanceActivityCategory } from "../../mock/types";

interface ActivityTabProps {
  record: GpuInstanceRecord;
}

const ALL = "all" as const;

export default function ActivityTab({ record }: ActivityTabProps) {
  const t = useTranslations("gpuInstances.details.activity");
  const [category, setCategory] = useState<InstanceActivityCategory | typeof ALL>(ALL);

  const events = useMemo(() => {
    const list = [...(record.activity ?? [])].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
    if (category === ALL) {
      return list;
    }
    return list.filter((e) => e.category === category);
  }, [category, record.activity]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={category}
          onValueChange={(v) => setCategory(v as InstanceActivityCategory | typeof ALL)}
        >
          <SelectTrigger size="sm" className="w-44 shrink-0">
            <SelectValue placeholder={t("filter")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("categories.all")}</SelectItem>
            <SelectItem value="lifecycle">{t("categories.lifecycle")}</SelectItem>
            <SelectItem value="storage">{t("categories.storage")}</SelectItem>
            <SelectItem value="networking">{t("categories.networking")}</SelectItem>
            <SelectItem value="access">{t("categories.access")}</SelectItem>
            <SelectItem value="endpoints">{t("categories.endpoints")}</SelectItem>
            <SelectItem value="system">{t("categories.system")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <SectionCard title={t("timeline.title")} description={t("timeline.description")}>
        {events.length ? (
          <ul className="relative space-y-0 border-s-2 border-gray-200 ps-4 dark:border-gray-700">
            {events.map((event) => (
              <ActivityTimelineItem key={event.id} event={event} t={t} />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground-sm">{t("timeline.empty")}</p>
        )}
      </SectionCard>
    </div>
  );
}

function ActivityTimelineItem({
  event,
  t,
}: {
  event: NonNullable<GpuInstanceRecord["activity"]>[number];
  t: ReturnType<typeof useTranslations<"gpuInstances.details.activity">>;
}) {
  const [open, setOpen] = useState(false);
  const tone =
    event.status === "success"
      ? "bg-brand-cyan-500"
      : event.status === "error"
        ? "bg-brand-magenta-500"
        : event.status === "warning"
          ? "bg-brand-500"
          : "bg-brand-500";

  return (
    <li className="relative pb-5 last:pb-0">
      <span
        className={cn(
          "absolute -start-[1.3125rem] top-1.5 size-2.5 rounded-full border-2 border-white dark:border-gray-900",
          tone,
        )}
        aria-hidden
      />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{event.title}</p>
          <p className="text-muted-foreground-xs">
            {new Date(event.timestamp).toLocaleString()} · {t(`categories.${event.category}`)}
          </p>
          {event.description ? (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{event.description}</p>
          ) : null}
        </div>
        {event.details ? (
          <Collapsible open={open} onOpenChange={setOpen}>
            <CollapsibleTrigger className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300">
              {t("details")}
              <ChevronDownIcon className={cn("size-4", open && "rotate-180")} />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 rounded-md bg-gray-50 p-3 text-xs text-gray-700 dark:bg-gray-900 dark:text-gray-300">
              {event.details}
            </CollapsibleContent>
          </Collapsible>
        ) : null}
      </div>
    </li>
  );
}