"use client";

import {
  appCompactBrandOutlineButtonClass,
  appCompactOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import FloatingToast from "@/components/common/floating-toast";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import PendingApprovalBanner from "@/components/common/approval/pending-approval-banner";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { PROVISIONING_FINAL_PAUSE_MS } from "@/lib/provisioning-demo-timing";
import {
  SERVICE_RESTART_STAGE_IDS,
  SERVICE_RESTART_STAGE_MS,
} from "@/lib/service-restart-stages";
import { HorizontalDotsIcon } from "@/icons";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useCallback, useState, type ReactNode } from "react";
import { getModelById } from "../../mock/catalog";
import { useDeploymentLifecycle } from "../hooks/use-deployment-lifecycle";
import { resolveInferenceApiUrl } from "../lib/deployment-endpoints";
import { resolveWorkspaceLabel } from "../lib/deployment-workspace";
import type { ModelDeploymentRecord, ModelEndpointRecord } from "../mock/types";
import DeploymentStatusBadge from "../shared/deployment-status-badge";
import { useAiDeploymentsStore } from "../hooks/use-ai-deployments-store";
import type { DeploymentDetailsTab } from "./types";

interface DeploymentActionToolbarProps {
  deployment: ModelDeploymentRecord;
  endpoint?: ModelEndpointRecord;
  activeTab?: DeploymentDetailsTab;
  onNavigateTab: (tab: DeploymentDetailsTab) => void;
  copyToastTitle: string;
  children?: (actions: ReactNode) => ReactNode;
}

function isTransitional(status: ModelDeploymentRecord["status"]) {
  return (
    status === "provisioning" ||
    status === "starting" ||
    status === "stopping" ||
    status === "restarting" ||
    status === "deleting"
  );
}

export default function DeploymentActionToolbar({
  deployment,
  endpoint,
  activeTab,
  onNavigateTab,
  copyToastTitle,
  children,
}: DeploymentActionToolbarProps) {
  const t = useTranslations("aiModels.deployments.details.actions");
  const router = useRouter();
  const { updateDeploymentStatus, refreshFromStorage } = useAiDeploymentsStore();
  const lifecycle = useDeploymentLifecycle(deployment.id);
  const restartFlow = useServiceRestartFlow();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [approvalAction, setApprovalAction] = useState<"stop" | "delete" | null>(null);
  const [pending, setPending] = useState(false);
  const [copyToastOpen, setCopyToastOpen] = useState(false);

  const status = deployment.status;
  const busy = lifecycle.busy || isTransitional(status);
  const awaitingApproval = Boolean(deployment.pendingApproval);
  const isRunning = status === "running";
  const isStopped = status === "stopped";
  const inferenceUrl = resolveInferenceApiUrl(deployment, endpoint);

  const deploymentRestartMs =
    SERVICE_RESTART_STAGE_MS * SERVICE_RESTART_STAGE_IDS.length + PROVISIONING_FINAL_PAUSE_MS;

  const handleRestart = useCallback(() => {
    const model = getModelById(deployment.modelId);
    restartFlow.promptRestart({
      kind: "deployment",
      resourceName: deployment.displayName ?? deployment.name,
      resourceMeta: `${resolveWorkspaceLabel(deployment)} · ${model?.name ?? deployment.modelId}`,
      rows: [
        { label: t("rowName"), value: deployment.displayName ?? deployment.name },
        { label: t("rowModel"), value: model?.name ?? deployment.modelId },
        {
          label: t("rowStatus"),
          value: <DeploymentStatusBadge status="provisioning" />,
        },
      ],
      run: async () => {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, deploymentRestartMs);
        });
        updateDeploymentStatus(deployment.id, "provisioning");
        router.push(`/ai-models/deployments/${deployment.id}/provisioning`);
      },
    });
  }, [
    deployment,
    deploymentRestartMs,
    restartFlow,
    router,
    t,
    updateDeploymentStatus,
  ]);

  async function copyEndpoint() {
    if (!inferenceUrl) {
      return;
    }
    try {
      await navigator.clipboard.writeText(inferenceUrl);
      setCopyToastOpen(true);
    } catch {
      /* ignore */
    }
  }

  const canTest = isRunning && !busy;
  const canStop = isRunning && !busy && !awaitingApproval;
  const canStart = isStopped && !busy;
  const canRestart = isRunning && !busy && !restartFlow.busy;
  const canDelete = !busy && !awaitingApproval;

  const showPlaygroundShortcut = activeTab !== "playground";

  const actionButtons = (
    <>
      {showPlaygroundShortcut ? (
        <Button
          type="button"
          variant="brand"
          size="sm"
          className={appCompactPrimaryButtonClass}
          disabled={!canTest}
          title={!canTest ? t("playgroundDisabled") : undefined}
          onClick={() => onNavigateTab("playground")}
        >
          {t("playground")}
        </Button>
      ) : null}
      <Button
        type="button"
        variant="brandOutline"
        size="sm"
        className={appCompactBrandOutlineButtonClass}
        disabled={!inferenceUrl}
        onClick={() => void copyEndpoint()}
      >
        {t("copyEndpoint")}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="brandOutline"
              size="sm"
              className={cn(appCompactBrandOutlineButtonClass, "gap-1.5")}
              aria-label={t("more")}
            >
              {t("more")}
              <HorizontalDotsIcon className="size-4" aria-hidden />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            render={
              <Link
                href={`/ai-models/deployments/create?model=${encodeURIComponent(deployment.modelId)}`}
              />
            }
            disabled={busy}
          >
            {t("editConfiguration")}
          </DropdownMenuItem>
          {canStart ? (
            <DropdownMenuItem onClick={() => void lifecycle.start()}>{t("start")}</DropdownMenuItem>
          ) : (
            <DropdownMenuItem disabled>{t("startDisabled")}</DropdownMenuItem>
          )}
          {canStop ? (
            <DropdownMenuItem onClick={() => setApprovalAction("stop")}>
              {t("stop")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem disabled>{t("stopDisabled")}</DropdownMenuItem>
          )}
          <DropdownMenuItem disabled={!canRestart} onClick={handleRestart}>
            {t("restart")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={!canDelete}
            onClick={() => setDeleteOpen(true)}
          >
            {t("delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const chrome = (
    <>
      <ServiceRestartFlowDialogs flow={restartFlow} />
      <FloatingToast
        open={copyToastOpen}
        title={copyToastTitle}
        onDismiss={() => setCopyToastOpen(false)}
      />
      <FloatingToast
        open={toast != null}
        title={toast?.title ?? ""}
        description={toast?.description}
        onDismiss={clearToast}
      />
      {deployment.pendingApproval ? (
        <PendingApprovalBanner action={deployment.pendingApproval.action} className="mb-4" />
      ) : null}
    </>
  );

  const dialogs = (
    <>
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {t("deleteBody", { name: deployment.displayName ?? deployment.name })}
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              className={appCompactOutlineButtonClass}
              onClick={() => setDeleteOpen(false)}
            >
              {t("cancel")}
            </Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => {
                setDeleteOpen(false);
                setApprovalAction("delete");
              }}
            >
              {t("confirmDelete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RequestApprovalSubmitDialog
        open={approvalAction != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalAction(null);
          }
        }}
        resourceName={deployment.displayName ?? deployment.name}
        action={approvalAction ?? "stop"}
        resourceKind="deployment"
        approverSummary={approverSummary(deployment.projectId)}
        onSubmit={(reason) => {
          if (!approvalAction) {
            return;
          }
          setPending(true);
          submitResourceApproval(
            {
              resourceKind: "deployment",
              resourceId: deployment.id,
              resourceName: deployment.displayName ?? deployment.name,
              projectId: deployment.projectId,
              action: approvalAction,
              reason,
            },
            async () => {
              if (approvalAction === "delete") {
                await lifecycle.remove();
                router.push("/ai-models/deployments");
              } else {
                await lifecycle.stop();
              }
              refreshFromStorage();
              setApprovalAction(null);
              setPending(false);
            },
          );
        }}
      />
    </>
  );

  if (children) {
    return (
      <>
        {chrome}
        {children(actionButtons)}
        {dialogs}
      </>
    );
  }

  return (
    <>
      {chrome}
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">{actionButtons}</div>
      {dialogs}
    </>
  );
}