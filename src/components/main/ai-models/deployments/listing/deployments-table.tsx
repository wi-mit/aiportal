"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { getModelById } from "../../mock/catalog";
import { formatDeploymentModelVersion } from "../lib/format-deployment-model-version";
import { resolveWorkspaceLabel } from "../lib/deployment-workspace";
import type { ModelDeploymentRecord } from "../mock/types";
import DeploymentStatusBadge from "../shared/deployment-status-badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import { PROVISIONING_FINAL_PAUSE_MS } from "@/lib/provisioning-demo-timing";
import {
  SERVICE_RESTART_STAGE_IDS,
  SERVICE_RESTART_STAGE_MS,
} from "@/lib/service-restart-stages";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { useAiDeploymentsStore } from "../hooks/use-ai-deployments-store";
import { useDeploymentLifecycle } from "../hooks/use-deployment-lifecycle";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface DeploymentsTableProps {
  rows: ModelDeploymentRecord[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function DeploymentsTable({
  rows,
  page,
  pageSize,
  totalFiltered,
  onPageChange,
  onPageSizeChange,
}: DeploymentsTableProps) {
  const t = useTranslations("aiModels.deployments.listing.table");
  const router = useRouter();
  const { refreshFromStorage, updateDeploymentStatus, getDeployment } =
    useAiDeploymentsStore();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [approvalDeleteId, setApprovalDeleteId] = useState<string | null>(null);
  const [approvalStopId, setApprovalStopId] = useState<string | null>(null);
  const [lifecycleJob, setLifecycleJob] = useState<{ id: string; op: "stop" } | null>(
    null,
  );
  const restartFlow = useServiceRestartFlow();

  const deploymentRestartMs =
    SERVICE_RESTART_STAGE_MS * SERVICE_RESTART_STAGE_IDS.length + PROVISIONING_FINAL_PAUSE_MS;

  const handleDeploymentRestart = useCallback(
    (row: ModelDeploymentRecord) => {
      const model = getModelById(row.modelId);
      restartFlow.promptRestart({
        kind: "deployment",
        resourceName: row.displayName ?? row.name,
        resourceMeta: `${resolveWorkspaceLabel(row)} · ${model?.name ?? row.modelId}`,
        rows: [
          { label: t("name"), value: row.displayName ?? row.name },
          { label: t("model"), value: model?.name ?? row.modelId },
          { label: t("workspace"), value: resolveWorkspaceLabel(row) },
          {
            label: t("status"),
            value: <DeploymentStatusBadge status="provisioning" />,
          },
        ],
        run: async () => {
          await new Promise<void>((resolve) => {
            window.setTimeout(resolve, deploymentRestartMs);
          });
          updateDeploymentStatus(row.id, "provisioning");
        },
      });
    },
    [deploymentRestartMs, getModelById, restartFlow, t, updateDeploymentStatus],
  );

  const approvalDeployment = approvalDeleteId
    ? getDeployment(approvalDeleteId)
    : undefined;
  const approvalStopDeployment = approvalStopId
    ? getDeployment(approvalStopId)
    : undefined;

  return (
    <>
      {lifecycleJob ? (
        <DeploymentLifecycleRunner
          deploymentId={lifecycleJob.id}
          onComplete={() => {
            refreshFromStorage();
            setLifecycleJob(null);
          }}
        />
      ) : null}
      <ServiceRestartFlowDialogs flow={restartFlow} />
      <InlineToast
        open={toast != null}
        title={toast?.title ?? ""}
        description={toast?.description}
        onDismiss={clearToast}
      />
      <ListingTableShell
        pagination={{
          total: totalFiltered,
          page,
          pageSize,
          onPageChange,
          onPageSizeChange,
        }}
      >
        <Table className="min-w-3xl">
          <ListingTableHeaderRow>
            <TableCell isHeader className={headerCell}>{t("name")}</TableCell>
            <TableCell isHeader className={headerCell}>{t("workspace")}</TableCell>
            <TableCell isHeader className={headerCell}>{t("model")}</TableCell>
            <TableCell isHeader className={headerCell}>{t("createdAt")}</TableCell>
            <TableCell isHeader className={headerCell}>{t("status")}</TableCell>
            <TableCell isHeader className={listingTableActionsHeaderClass}>
              {t("actions")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {rows.map((row) => {
              const model = getModelById(row.modelId);
              return (
                <TableRow
                  key={row.id}
                  className="cursor-pointer hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                  onClick={() => router.push(`/ai-models/deployments/${row.id}`)}
                >
                  <TableCell className={cell}>
                    <ListingStackedCell
                      primary={row.displayName ?? row.name}
                      secondary={row.id}
                    />
                  </TableCell>
                  <TableCell className={cell}>{resolveWorkspaceLabel(row)}</TableCell>
                  <TableCell className={cell}>
                    <ListingStackedCell
                      primary={model?.name ?? row.modelId}
                      secondary={formatDeploymentModelVersion(row.modelVersion)}
                      primaryClassName="font-normal text-gray-700 dark:text-gray-300"
                    />
                  </TableCell>
                  <TableCell className={cell}>
                    {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                      new Date(row.createdAt),
                    )}
                  </TableCell>
                  <TableCell className={cell}>
                    <DeploymentStatusBadge status={row.status} />
                  </TableCell>
                  <TableCell
                    className={`${cell} text-end`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DeploymentRowActions
                      row={row}
                      t={t}
                      onDelete={() => setDeleteId(row.id)}
                      onRestart={() => handleDeploymentRestart(row)}
                      onRequestStop={() => setApprovalStopId(row.id)}
                      restartBusy={restartFlow.busy}
                      refreshFromStorage={refreshFromStorage}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ListingTableShell>

      <Dialog open={Boolean(deleteId)} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">{t("deleteBody")}</p>
          <DialogFooter>
            <Button
              variant="outline"
              className={appOutlineButtonClass}
              onClick={() => setDeleteId(null)}
            >
              {t("cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteId) {
                  setApprovalDeleteId(deleteId);
                }
                setDeleteId(null);
              }}
            >
              {t("confirmDelete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RequestApprovalSubmitDialog
        open={approvalDeployment != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalDeleteId(null);
          }
        }}
        resourceName={
          approvalDeployment
            ? approvalDeployment.displayName ?? approvalDeployment.name
            : ""
        }
        action="delete"
        resourceKind="deployment"
        approverSummary={
          approvalDeployment
            ? approverSummary(approvalDeployment.projectId)
            : ""
        }
        onSubmit={(reason) => {
          if (!approvalDeployment) {
            return;
          }
          submitResourceApproval(
            {
              resourceKind: "deployment",
              resourceId: approvalDeployment.id,
              resourceName: approvalDeployment.displayName ?? approvalDeployment.name,
              projectId: approvalDeployment.projectId,
              action: "delete",
              reason,
            },
            () => {
              refreshFromStorage();
              setApprovalDeleteId(null);
            },
          );
        }}
      />

      <RequestApprovalSubmitDialog
        open={approvalStopDeployment != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalStopId(null);
          }
        }}
        resourceName={
          approvalStopDeployment
            ? approvalStopDeployment.displayName ?? approvalStopDeployment.name
            : ""
        }
        action="stop"
        resourceKind="deployment"
        approverSummary={
          approvalStopDeployment
            ? approverSummary(approvalStopDeployment.projectId)
            : ""
        }
        onSubmit={(reason) => {
          if (!approvalStopDeployment) {
            return;
          }
          submitResourceApproval(
            {
              resourceKind: "deployment",
              resourceId: approvalStopDeployment.id,
              resourceName:
                approvalStopDeployment.displayName ?? approvalStopDeployment.name,
              projectId: approvalStopDeployment.projectId,
              action: "stop",
              reason,
            },
            () => {
              setLifecycleJob({ id: approvalStopDeployment.id, op: "stop" });
              setApprovalStopId(null);
            },
          );
        }}
      />
    </>
  );
}

function DeploymentLifecycleRunner({
  deploymentId,
  onComplete,
}: {
  deploymentId: string;
  onComplete: () => void;
}) {
  const lifecycle = useDeploymentLifecycle(deploymentId);
  const stopRef = useRef(lifecycle.stop);
  stopRef.current = lifecycle.stop;

  useEffect(() => {
    let cancelled = false;
    void stopRef.current().finally(() => {
      if (!cancelled) {
        onComplete();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [deploymentId, onComplete]);

  return null;
}

function DeploymentRowActions({
  row,
  t,
  onDelete,
  onRestart,
  onRequestStop,
  restartBusy,
  refreshFromStorage,
}: {
  row: ModelDeploymentRecord;
  t: ReturnType<typeof useTranslations>;
  onDelete: () => void;
  onRestart: () => void;
  onRequestStop: () => void;
  restartBusy?: boolean;
  refreshFromStorage: () => void;
}) {
  const lifecycle = useDeploymentLifecycle(row.id);

  function guardRowClick(handler: () => void) {
    return (event: MouseEvent) => {
      event.stopPropagation();
      handler();
    };
  }

  return (
    <TableRowActionsMenu>
      <DropdownMenuItem render={<Link href={`/ai-models/deployments/${row.id}`} />}>
        {t("viewDetails")}
      </DropdownMenuItem>
      <DropdownMenuItem
        render={<Link href={`/ai-models/deployments/${row.id}?tab=playground`} />}
      >
        {t("playground")}
      </DropdownMenuItem>
      <DropdownMenuItem
        render={<Link href={`/ai-models/deployments/${row.id}?tab=api-access`} />}
      >
        {t("apiEndpoint")}
      </DropdownMenuItem>
      <DropdownMenuItem disabled={restartBusy} onClick={guardRowClick(onRestart)}>
        {t("restart")}
      </DropdownMenuItem>
      {row.status === "running" ? (
        <DropdownMenuItem
          disabled={lifecycle.busy || Boolean(row.pendingApproval)}
          onClick={guardRowClick(onRequestStop)}
        >
          {t("stop")}
        </DropdownMenuItem>
      ) : null}
      {row.status === "stopped" ? (
        <DropdownMenuItem
          disabled={lifecycle.busy}
          onClick={guardRowClick(() => {
            void lifecycle.start().then(refreshFromStorage);
          })}
        >
          {t("start")}
        </DropdownMenuItem>
      ) : null}
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={guardRowClick(onDelete)}>
        {t("delete")}
      </DropdownMenuItem>
    </TableRowActionsMenu>
  );
}
