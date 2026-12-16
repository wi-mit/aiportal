"use client";

import { getNotebookComputePlan } from "../mock/catalog";
import type { NotebookRecord } from "../mock/types";
import type { JupyterRuntimeStatus } from "../lib/jupyter-demo";
import NotebookOverviewInfoCard from "./notebook-overview-info-card";
import NotebookQuickActionsCard from "./notebook-quick-actions-card";
import NotebookRuntimeStatusCard from "./notebook-runtime-status-card";
import NotebookWorkspaceAccessCard from "./notebook-workspace-access-card";

interface NotebookOverviewTabProps {
  notebook: NotebookRecord;
  openUrl: string | null;
  linked: boolean;
  runtimeStatus: JupyterRuntimeStatus;
  lifecycleRunning: boolean;
  checking: boolean;
  canOpenJupyter: boolean;
  canShowUrl: boolean;
  accessTokenConfigured: boolean;
  onOpenJupyter: () => void;
  onStop: () => void;
  onStart: () => void;
  onRestart: () => void;
  onCheckConnection: () => void;
  onRetryConnection: () => void;
}

export default function NotebookOverviewTab({
  notebook,
  openUrl,
  linked,
  runtimeStatus,
  lifecycleRunning,
  checking,
  canOpenJupyter,
  canShowUrl,
  accessTokenConfigured,
  onOpenJupyter,
  onStop,
  onStart,
  onRestart,
  onCheckConnection,
  onRetryConnection,
}: NotebookOverviewTabProps) {
  const plan = getNotebookComputePlan(notebook.computePlanId);
  const requestedGpu = notebook.computeType === "gpu" || plan?.computeType === "gpu";

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="flex flex-col gap-4 lg:col-span-2">
        <NotebookOverviewInfoCard notebook={notebook} />
        <NotebookWorkspaceAccessCard
          notebookId={notebook.id}
          openUrl={openUrl}
          canOpen={canOpenJupyter}
          canShowUrl={canShowUrl}
          linked={linked}
          accessTokenConfigured={accessTokenConfigured}
          onOpen={onOpenJupyter}
        />
      </div>
      <div className="flex flex-col gap-4">
        <NotebookQuickActionsCard
          notebook={notebook}
          onStop={onStop}
          onStart={onStart}
          onRestart={onRestart}
        />
        <NotebookRuntimeStatusCard
          notebook={notebook}
          linked={linked}
          runtimeStatus={runtimeStatus}
          lifecycleRunning={lifecycleRunning}
          checking={checking}
          requestedGpu={requestedGpu}
          onCheckConnection={onCheckConnection}
          onRetry={onRetryConnection}
        />
      </div>
    </div>
  );
}