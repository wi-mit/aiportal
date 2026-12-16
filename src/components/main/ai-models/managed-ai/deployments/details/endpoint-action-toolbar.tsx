"use client";

import {
  appCompactBrandOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import FloatingToast from "@/components/common/floating-toast";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { HorizontalDotsIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { ManagedAiEndpoint } from "../../lib/types";
import type { ManagedAiEndpointDetailsTab } from "./types";

interface EndpointActionToolbarProps {
  endpoint: ManagedAiEndpoint;
  activeTab: ManagedAiEndpointDetailsTab;
  onNavigateTab: (tab: ManagedAiEndpointDetailsTab) => void;
}

export default function EndpointActionToolbar({
  endpoint,
  activeTab,
  onNavigateTab,
}: EndpointActionToolbarProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.actions");
  const [toast, setToast] = useState<string | null>(null);
  const canTest = endpoint.status === "running";

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(endpoint.endpointUrl);
      setToast(t("copySuccess"));
    } catch {
      setToast(t("copyFailed"));
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        {canTest && activeTab !== "playground" ? (
          <Button
            type="button"
            className={appCompactPrimaryButtonClass}
            onClick={() => onNavigateTab("playground")}
          >
            {t("openPlayground")}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className={appCompactBrandOutlineButtonClass}
          onClick={() => void copyUrl()}
        >
          {t("copyUrl")}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button type="button" variant="outline" className={appCompactBrandOutlineButtonClass} />
            }
          >
            <HorizontalDotsIcon className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onNavigateTab("overview")}>
              {t("viewOverview")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigateTab("api-access")}>
              {t("viewApiAccess")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigateTab("monitoring")}>
              {t("viewMonitoring")}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={
                <Link href={`/ai-models/managed-ai/reports/${endpoint.workloadId}`} />
              }
            >
              {t("viewReports")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <FloatingToast open={Boolean(toast)} title={toast ?? ""} onDismiss={() => setToast(null)} />
    </>
  );
}