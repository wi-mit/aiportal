"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appBrandOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useRouter } from "@/i18n/navigation";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import AiPageLoading from "../../shared/ai-page-loading";
import { useJupyterRuntime } from "../hooks/use-jupyter-runtime";
import { useNotebookLifecycle } from "../hooks/use-notebook-lifecycle";
import { useNotebooksStore } from "../hooks/use-notebooks-store";
import { displayNameFor, formatComputeSummary, formatEnvironmentName, formatStorageSummary } from "../lib/format";
import NotebookStatusBadge from "../shared/notebook-status-badge";
import { formatDisplayDate } from "../lib/records";
import { getNotebookComputePlan } from "../mock/catalog";
import { IDLE_TIMEOUT_OPTIONS } from "../mock/types";
import NotebookAccessTabContent from "./notebook-access-tab-content";
import NotebookConfigurationSheet from "./notebook-configuration-sheet";
import NotebookDetailsActions from "./notebook-details-actions";
import NotebookDetailsStatusBadges from "./notebook-details-status-badges";
import NotebookMonitoringTab from "./notebook-monitoring-tab";
import NotebookOverviewTab from "./notebook-overview-tab";
import PendingApprovalBanner from "@/components/common/approval/pending-approval-banner";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";

const SEED_NOTEBOOK_HERO_IDS = ["nb-vision-lab", "nb-nlp-scratch"] as const;

function isSeedNotebookHeroId(
  id: string,
): id is (typeof SEED_NOTEBOOK_HERO_IDS)[number] {
  return (SEED_NOTEBOOK_HERO_IDS as readonly string[]).includes(id);
}

export default function NotebookDetails({ notebookId }: { notebookId: string }) {
  const t = useTranslations("aiModels.notebooks.details");
  const tProvMeta = useTranslations("aiModels.notebooks.provisioning.meta");
  const tProvStatus = useTranslations("aiModels.notebooks.provisioning");
  const router = useRouter();
  const { hydrated, getNotebook, refreshFromStorage, updateDisplayName, updateAutoStop } =
    useNotebooksStore();
  const notebook = getNotebook(notebookId);
  const { start, restart } = useNotebookLifecycle(notebookId);
  const restartFlow = useServiceRestartFlow();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();
  const [approvalAction, setApprovalAction] = useState<"stop" | "delete" | null>(null);
  const jupyter = useJupyterRuntime(notebookId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [editAutoStopOpen, setEditAutoStopOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [displayNameDraft, setDisplayNameDraft] = useState("");
  const [autoStopDraft, setAutoStopDraft] = useState({ enabled: true, minutes: 60 });

  const handleRestart = useCallback(() => {
    const record = getNotebook(notebookId);
    if (!record) {
      return;
    }
    restartFlow.promptRestart({
      kind: "notebook",
      resourceName: displayNameFor(record),
      resourceMeta: `${formatEnvironmentName(record)} · ${formatComputeSummary(record)}`,
      rows: [
        { label: tProvMeta("name"), value: displayNameFor(record) },
        { label: tProvMeta("environment"), value: formatEnvironmentName(record) },
        { label: tProvMeta("compute"), value: formatComputeSummary(record) },
        {
          label: tProvStatus("statusLabel"),
          value: <NotebookStatusBadge status="running" />,
        },
      ],
      run: restart,
    });
  }, [getNotebook, notebookId, restart, restartFlow, tProvMeta, tProvStatus]);

  if (!hydrated) {
    return <AiPageLoading />;
  }

  if (!notebook) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-sm text-muted-foreground-sm">{t("missing")}</p>
        <Link href="/ai-models/notebooks" className={`${appPrimaryButtonClass} mt-4 inline-flex`}>
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const plan = getNotebookComputePlan(notebook.computePlanId);
  const lifecycleRunning = notebook.status === "running";
  const canOpenWorkspace =
    jupyter.linked && lifecycleRunning && jupyter.status === "ready";
  /** Shared demo URL/token stay visible for stopped and legacy seed notebooks. */
  const canShowUrl = jupyter.linked && Boolean(jupyter.openUrl);

  const heroSubtitle = isSeedNotebookHeroId(notebook.id)
    ? t(`seedDescriptions.${notebook.id}`)
    : notebook.description?.trim() || t("heroSubtitle");

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.aiModels"), href: "/ai-models/notebooks" },
          { label: t("crumbs.notebooks"), href: "/ai-models/notebooks" },
          { label: displayNameFor(notebook) },
        ]}
        title={displayNameFor(notebook)}
        subtitle={heroSubtitle}
        action={<NotebookDetailsStatusBadges notebook={notebook} />}
      />

      <ServiceRestartFlowDialogs flow={restartFlow} />

      <InlineToast
        open={toast != null}
        title={toast?.title ?? ""}
        description={toast?.description}
        onDismiss={clearToast}
      />
      {notebook.pendingApproval ? (
        <PendingApprovalBanner
          action={notebook.pendingApproval.action}
          className="mb-4"
          inboxHref="/ai-models/notebooks/approval-requests"
        />
      ) : null}

      <NotebookDetailsActions
        notebook={notebook}
        canOpenJupyter={canOpenWorkspace}
        onOpenJupyter={jupyter.openJupyterLab}
        onStop={() => setApprovalAction("stop")}
        onStart={() => start()}
        onRestart={handleRestart}
        onViewConfig={() => setConfigOpen(true)}
        onEditDisplayName={() => {
          setDisplayNameDraft(notebook.displayName ?? "");
          setEditNameOpen(true);
        }}
        onEditAutoStop={() => {
          setAutoStopDraft({
            enabled: notebook.autoStopEnabled,
            minutes: notebook.idleTimeoutMinutes,
          });
          setEditAutoStopOpen(true);
        }}
        onDeleteRequest={() => setConfirmDelete(true)}
      />

      <Tabs defaultValue="overview" className="mt-4">
        <TabsList
          variant="line"
          className="w-full flex-nowrap justify-start gap-0 overflow-x-auto overflow-y-hidden no-scrollbar sm:flex-wrap sm:overflow-visible"
        >
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="monitoring">{t("tabs.monitoring")}</TabsTrigger>
          <TabsTrigger value="storage">{t("tabs.storage")}</TabsTrigger>
          <TabsTrigger value="access">{t("tabs.access")}</TabsTrigger>
          <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <NotebookOverviewTab
            notebook={notebook}
            openUrl={jupyter.openUrl}
            linked={jupyter.linked}
            runtimeStatus={jupyter.status}
            lifecycleRunning={lifecycleRunning}
            checking={jupyter.checking}
            canOpenJupyter={canOpenWorkspace}
            canShowUrl={canShowUrl}
            accessTokenConfigured={jupyter.accessTokenConfigured}
            onOpenJupyter={jupyter.openJupyterLab}
            onStop={() => setApprovalAction("stop")}
            onStart={() => start()}
            onRestart={handleRestart}
            onCheckConnection={() => void jupyter.checkConnection()}
            onRetryConnection={() => void jupyter.refresh()}
          />
        </TabsContent>

        <TabsContent value="monitoring" className="mt-4">
          <NotebookMonitoringTab
            isRunning={notebook.status === "running"}
            showGpu={plan?.computeType === "gpu"}
          />
        </TabsContent>

        <TabsContent value="storage" className="mt-4 space-y-3">
          <GridFacts
            rows={[
              [t("fields.storage"), formatStorageSummary(notebook)],
              [t("storage.policy"), notebook.storagePolicy],
              [t("storage.status"), t(`readiness.${notebook.workspaceReadiness}`)],
            ]}
          />
          <p className="text-sm text-muted-foreground-sm">
            {canOpenWorkspace ? t("storage.openHint") : t("storage.stoppedHint")}
          </p>
        </TabsContent>

        <TabsContent value="access" className="mt-4">
          <NotebookAccessTabContent
            notebookId={notebook.id}
            openUrl={jupyter.openUrl}
            linked={jupyter.linked}
            runtimeStatus={jupyter.status}
            lifecycleRunning={lifecycleRunning}
            canOpenJupyter={canOpenWorkspace}
            canShowUrl={canShowUrl}
            accessTokenConfigured={jupyter.accessTokenConfigured}
            onOpenJupyter={jupyter.openJupyterLab}
            onCheckConnection={() => void jupyter.checkConnection()}
          />
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <ol className="space-y-3">
            {notebook.activity.map((event) => (
              <li
                key={event.id}
                className="rounded-md border border-gray-200 px-4 py-3 dark:border-gray-800"
              >
                <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
                  {event.title}
                </p>
                <p className="text-xs text-muted-foreground-xs">
                  {formatDisplayDate(event.timestamp)} · {event.description}
                </p>
              </li>
            ))}
          </ol>
        </TabsContent>
      </Tabs>

      <NotebookConfigurationSheet
        open={configOpen}
        onOpenChange={setConfigOpen}
        notebook={notebook}
      />

      <Dialog open={editNameOpen} onOpenChange={setEditNameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("editDisplayName")}</DialogTitle>
          </DialogHeader>
          <Input
            value={displayNameDraft}
            onChange={(event) => setDisplayNameDraft(event.target.value)}
          />
          <DialogFooter>
            <Button type="button" onClick={() => setEditNameOpen(false)}>
              {t("cancel")}
            </Button>
            <Button
              type="button"
              className={appPrimaryButtonClass}
              onClick={() => {
                updateDisplayName(notebook.id, displayNameDraft);
                setEditNameOpen(false);
              }}
            >
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editAutoStopOpen} onOpenChange={setEditAutoStopOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("editAutoStop")}</DialogTitle>
          </DialogHeader>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoStopDraft.enabled}
              onChange={(event) =>
                setAutoStopDraft((prev) => ({ ...prev, enabled: event.target.checked }))
              }
            />
            {t("autoStopToggle")}
          </label>
          <select
            className="mt-2 h-10 w-full rounded-md border border-gray-200 px-3 text-sm dark:border-gray-700 dark:bg-transparent"
            disabled={!autoStopDraft.enabled}
            value={autoStopDraft.minutes}
            onChange={(event) =>
              setAutoStopDraft((prev) => ({
                ...prev,
                minutes: Number(event.target.value),
              }))
            }
          >
            {IDLE_TIMEOUT_OPTIONS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {t("autoStopOn", { minutes })}
              </option>
            ))}
          </select>
          <DialogFooter>
            <Button type="button" onClick={() => setEditAutoStopOpen(false)}>
              {t("cancel")}
            </Button>
            <Button
              type="button"
              className={appPrimaryButtonClass}
              onClick={() => {
                updateAutoStop(
                  notebook.id,
                  autoStopDraft.enabled,
                  autoStopDraft.minutes,
                );
                setEditAutoStopOpen(false);
              }}
            >
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 dark:text-gray-300">{t("deleteBody")}</p>
          <Input
            placeholder={notebook.technicalName}
            value={deleteConfirmName}
            onChange={(event) => setDeleteConfirmName(event.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              {t("cancel")}
            </Button>
            <Button
              variant="destructive"
              disabled={deleteConfirmName !== notebook.technicalName}
              onClick={() => {
                setConfirmDelete(false);
                setDeleteConfirmName("");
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
        resourceName={displayNameFor(notebook)}
        action={approvalAction ?? "stop"}
        resourceKind="notebook"
        approverSummary={approverSummary(notebook.projectId)}
        onSubmit={(reason) => {
          if (!approvalAction) {
            return;
          }
          submitResourceApproval(
            {
              resourceKind: "notebook",
              resourceId: notebook.id,
              resourceName: displayNameFor(notebook),
              projectId: notebook.projectId,
              action: approvalAction,
              reason,
            },
            () => {
              refreshFromStorage();
              setApprovalAction(null);
            },
          );
        }}
      />
    </div>
  );
}

function GridFacts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/3"
        >
          <dt className="text-xs text-muted-foreground-xs">{label}</dt>
          <dd className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">{value}</dd>
        </div>
      ))}
    </dl>
  );
}