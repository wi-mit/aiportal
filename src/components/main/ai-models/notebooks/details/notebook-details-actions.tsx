"use client";

import { appBrandOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { Link } from "@/i18n/navigation";
import { DocIcon, ExternalLinkIcon, HorizontalDotsIcon, PencilIcon, RegenerateIcon, TrashBinIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { NotebookRecord } from "../mock/types";

interface NotebookDetailsActionsProps {
  notebook: NotebookRecord;
  canOpenJupyter: boolean;
  onOpenJupyter: () => void;
  onStop: () => void;
  onStart: () => void;
  onRestart: () => void;
  onViewConfig: () => void;
  onEditDisplayName: () => void;
  onEditAutoStop: () => void;
  onDeleteRequest: () => void;
}

export default function NotebookDetailsActions({
  notebook,
  canOpenJupyter,
  onOpenJupyter,
  onStop,
  onStart,
  onRestart,
  onViewConfig,
  onEditDisplayName,
  onEditAutoStop,
  onDeleteRequest,
}: NotebookDetailsActionsProps) {
  const t = useTranslations("aiModels.notebooks.details");
  const tActions = useTranslations("aiModels.notebooks.details.actions");

  const awaitingApproval = Boolean(notebook.pendingApproval);
  const isRunning = notebook.status === "running";
  const isStopped = notebook.status === "stopped";
  const isProvisioning =
    notebook.status === "provisioning" || notebook.status === "starting";
  const isFailed = notebook.status === "failed";

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/3">
      {canOpenJupyter ? (
        <Button type="button" className={appPrimaryButtonClass} onClick={onOpenJupyter}>
          <ExternalLinkIcon className="size-4" />
          {t("openJupyterLab")}
        </Button>
      ) : null}

      {isRunning ? (
        <Button
          type="button"
          className={appBrandOutlineButtonClass}
          onClick={onStop}
          disabled={awaitingApproval}
        >
          {t("stop")}
        </Button>
      ) : null}

      {isStopped ? (
        <Button type="button" className={appPrimaryButtonClass} onClick={onStart}>
          {t("startNotebook")}
        </Button>
      ) : null}

      {isProvisioning ? (
        <Link
          href={`/ai-models/notebooks/${notebook.id}/provisioning`}
          className={appPrimaryButtonClass}
        >
          {t("viewProvisioning")}
        </Link>
      ) : null}

      {isFailed ? (
        <Link
          href={`/ai-models/notebooks/${notebook.id}/provisioning`}
          className={appBrandOutlineButtonClass}
        >
          {tActions("viewFailure")}
        </Link>
      ) : null}

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className={appBrandOutlineButtonClass}
              aria-label={tActions("more")}
            >
              <HorizontalDotsIcon className="size-4" />
              {tActions("more")}
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onViewConfig}>
            <DocIcon className="size-4" />
            {tActions("viewConfiguration")}
          </DropdownMenuItem>
          {isRunning ? (
            <DropdownMenuItem onClick={onRestart}>
              <RegenerateIcon className="size-4" />
              {t("restart")}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onClick={onEditDisplayName}>
            <PencilIcon className="size-4" />
            {t("editDisplayName")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onEditAutoStop}>{t("editAutoStop")}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={onDeleteRequest}
            disabled={awaitingApproval}
          >
            <TrashBinIcon className="size-4" />
            {t("delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}