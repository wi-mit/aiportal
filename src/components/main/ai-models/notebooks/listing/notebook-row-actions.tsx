"use client";

import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { isJupyterDemoNotebook } from "../lib/jupyter-demo";
import {
  displayNameFor,
  formatComputeSummary,
  formatEnvironmentName,
} from "../lib/format";
import { useJupyterRuntime } from "../hooks/use-jupyter-runtime";
import { useNotebookLifecycle } from "../hooks/use-notebook-lifecycle";
import NotebookStatusBadge from "../shared/notebook-status-badge";
import type { NotebookRecord } from "../mock/types";

interface NotebookRowActionsProps {
  notebook: NotebookRecord;
  onRequestStop?: () => void;
}

export default function NotebookRowActions({
  notebook,
  onRequestStop,
}: NotebookRowActionsProps) {
  const t = useTranslations("aiModels.notebooks.listing.table");
  const tProvMeta = useTranslations("aiModels.notebooks.provisioning.meta");
  const tProvStatus = useTranslations("aiModels.notebooks.provisioning");
  const router = useRouter();
  const { start, restart } = useNotebookLifecycle(notebook.id);
  const jupyter = useJupyterRuntime(notebook.id);
  const restartFlow = useServiceRestartFlow();
  const jupyterLinked = isJupyterDemoNotebook(notebook.id);
  const awaitingApproval = Boolean(notebook.pendingApproval);

  const handleRestart = useCallback(() => {
    restartFlow.promptRestart({
      kind: "notebook",
      resourceName: displayNameFor(notebook),
      resourceMeta: `${formatEnvironmentName(notebook)} · ${formatComputeSummary(notebook)}`,
      rows: [
        { label: tProvMeta("name"), value: displayNameFor(notebook) },
        { label: tProvMeta("environment"), value: formatEnvironmentName(notebook) },
        { label: tProvMeta("compute"), value: formatComputeSummary(notebook) },
        {
          label: tProvStatus("statusLabel"),
          value: <NotebookStatusBadge status="running" />,
        },
      ],
      run: restart,
    });
  }, [notebook, restart, restartFlow, tProvMeta, tProvStatus]);

  return (
    <>
    <ServiceRestartFlowDialogs flow={restartFlow} />
    <TableRowActionsMenu>
      <DropdownMenuItem onClick={() => router.push(`/ai-models/notebooks/${notebook.id}`)}>
        {t("viewDetails")}
      </DropdownMenuItem>

      {notebook.status === "provisioning" ? (
        <DropdownMenuItem
          onClick={() => router.push(`/ai-models/notebooks/${notebook.id}/provisioning`)}
        >
          {t("viewProvisioning")}
        </DropdownMenuItem>
      ) : null}

      {notebook.status === "failed" ? (
        <DropdownMenuItem onClick={() => router.push(`/ai-models/notebooks/${notebook.id}`)}>
          {t("viewError")}
        </DropdownMenuItem>
      ) : null}

      {notebook.status === "running" ? (
        <>
          {jupyterLinked ? (
            <DropdownMenuItem onClick={() => jupyter.openJupyterLab()}>
              {t("openJupyterLab")}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            disabled={awaitingApproval}
            onClick={() => onRequestStop?.()}
          >
            {t("stop")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={restartFlow.busy || restartFlow.confirmOpen}
            onClick={handleRestart}
          >
            {t("restart")}
          </DropdownMenuItem>
        </>
      ) : null}

      {notebook.status === "stopped" ? (
        <DropdownMenuItem onClick={() => start()}>{t("start")}</DropdownMenuItem>
      ) : null}

      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={() => router.push(`/ai-models/notebooks/${notebook.id}`)}>
        {t("edit")}
      </DropdownMenuItem>
    </TableRowActionsMenu>
    </>
  );
}