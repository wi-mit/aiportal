"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import type { ComputeActivityEvent } from "../mock/types";
import { useTranslations } from "next-intl";

interface ComputeProvisioningDeploymentEventsProps {
  events: ComputeActivityEvent[];
}

export default function ComputeProvisioningDeploymentEvents({
  events,
}: ComputeProvisioningDeploymentEventsProps) {
  const t = useTranslations("compute.provisioning");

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
        <ul className="mt-3 space-y-2 text-sm">
          {events.map((evt) => (
            <li
              key={evt.id}
              className="flex flex-col gap-0.5 border-b border-gray-100 pb-2 last:border-0 dark:border-gray-800"
            >
              <span className="text-xs text-muted-foreground-xs">
                {new Date(evt.timestamp).toLocaleString()}
              </span>
              <span className="font-medium text-brand-emphasis">{evt.summary}</span>
              {evt.detail ? (
                <span className="text-muted-foreground-sm">{evt.detail}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}