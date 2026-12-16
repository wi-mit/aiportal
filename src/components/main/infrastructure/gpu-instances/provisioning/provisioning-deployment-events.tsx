"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import type { InstanceActivityEvent } from "../mock/types";
import { useTranslations } from "next-intl";

interface ProvisioningDeploymentEventsProps {
  events: InstanceActivityEvent[];
}

export default function ProvisioningDeploymentEvents({
  events,
}: ProvisioningDeploymentEventsProps) {
  const t = useTranslations("gpuInstances.provisioning");

  if (events.length === 0) {
    return null;
  }

  return (
    <Collapsible defaultOpen={false} className="mt-6 border-t border-gray-200 pt-4 dark:border-gray-800">
      <CollapsibleTrigger
        className="flex w-full items-center justify-between gap-2 rounded-md py-1 text-start text-sm font-medium text-brand-emphasis hover:bg-gray-50 dark:hover:bg-white/5"
        aria-expanded={undefined}
      >
        {t("deploymentEventsTitle")}
        <ChevronDownIcon className="size-4 shrink-0 text-gray-500 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <EventsTable
          events={events}
          labelCol={t("events.event")}
          statusCol={t("events.status")}
          timeCol={t("events.timestamp")}
        />
      </CollapsibleContent>
    </Collapsible>
  );
}

function EventsTable({
  events,
  labelCol,
  statusCol,
  timeCol,
}: {
  events: InstanceActivityEvent[];
  labelCol: string;
  statusCol: string;
  timeCol: string;
}) {
  return (
    <div className="custom-scrollbar mt-3 max-h-64 overflow-auto rounded-md border border-gray-200 dark:border-gray-800">
      <table className="w-full min-w-0 text-start text-xs">
        <thead className="sticky top-0 border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/60">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium text-muted-foreground-sm">
              {timeCol}
            </th>
            <th scope="col" className="px-3 py-2 font-medium text-muted-foreground-sm">
              {labelCol}
            </th>
            <th scope="col" className="px-3 py-2 font-medium text-muted-foreground-sm">
              {statusCol}
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr
              key={event.id}
              className="border-b border-gray-100 last:border-0 dark:border-gray-800/80"
            >
              <td className="whitespace-nowrap px-3 py-2 text-muted-foreground-sm">
                {new Date(event.timestamp).toLocaleString()}
              </td>
              <td className="px-3 py-2 text-gray-800 dark:text-gray-200">{event.title}</td>
              <td className="px-3 py-2 capitalize text-muted-foreground-sm">{event.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}