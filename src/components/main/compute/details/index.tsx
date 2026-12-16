"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import { appCompactPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../catalog/compute-shapes";
import { useComputeStore } from "../hooks/use-compute-store";
import ComputeStatusBadge, { computeStatusTranslationKey } from "../shared/compute-status-badge";
import ComputeInstanceActionToolbar from "./instance-action-toolbar";
import ComputeDetailsContentSkeleton from "./details-content-skeleton";
import OverviewTab from "./tabs/overview-tab";
import MonitoringTab from "./tabs/monitoring-tab";
import NetworkingTab from "./tabs/networking-tab";
import StorageTab from "./tabs/storage-tab";
import ActivityTab from "./tabs/activity-tab";
import AccessTab from "./tabs/access-tab";
import { DEFAULT_SSH_KEYS } from "../catalog/resources";
import {
  COMPUTE_DETAILS_TABS,
  parseComputeDetailsTab,
  type ComputeDetailsTab,
} from "./types";

function CopyToast({ open, title, onDismiss }: { open: boolean; title: string; onDismiss: () => void }) {
  if (!open) {
    return null;
  }
  return (
    <div
      role="status"
      className="fixed bottom-6 end-6 z-999 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm shadow-theme-md dark:border-gray-800 dark:bg-gray-900"
    >
      <span>{title}</span>
      <button type="button" className="ms-3 text-brand-emphasis" onClick={onDismiss}>
        ×
      </button>
    </div>
  );
}

export default function ComputeInstanceDetails({ instanceId }: { instanceId: string }) {
  const t = useTranslations("compute.details");
  const tTabs = useTranslations("compute.details.tabs");
  const tStatus = useTranslations("compute.status");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { getInstance, hydrated, refreshFromStorage, refreshInstanceTelemetry } = useComputeStore();

  const tab = parseComputeDetailsTab(searchParams.get("tab"));
  const [copyToast, setCopyToast] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const record = hydrated ? getInstance(instanceId) : undefined;
  const shape = record ? getComputeShape(record.form.shapeId) : undefined;

  const navigateTab = useCallback(
    (next: ComputeDetailsTab) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next === "overview") {
        params.delete("tab");
      } else {
        params.set("tab", next);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router, searchParams],
  );

  const onTabChange = (value: string) => {
    if (COMPUTE_DETAILS_TABS.includes(value as ComputeDetailsTab)) {
      navigateTab(value as ComputeDetailsTab);
    }
  };

  const onCopyId = async () => {
    if (!record) {
      return;
    }
    try {
      await navigator.clipboard.writeText(record.id);
      setCopyToast(true);
    } catch {
      /* ignore */
    }
  };

  const onRefresh = useCallback(async () => {
    if (refreshing) {
      return;
    }
    setRefreshing(true);
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    refreshFromStorage();
    refreshInstanceTelemetry(instanceId);
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    setRefreshing(false);
  }, [instanceId, refreshFromStorage, refreshInstanceTelemetry, refreshing]);

  if (!hydrated) {
    return null;
  }

  if (!record) {
    return (
      <SectionCard title={t("notFoundTitle")} description={t("notFoundBody")}>
        <p className="text-sm text-muted-foreground-sm">{t("notFoundBody")}</p>
        <Link href="/compute/instances" className={appCompactPrimaryButtonClass}>
          {t("backToList")}
        </Link>
      </SectionCard>
    );
  }

  const statusKey = computeStatusTranslationKey(record.lifecycleStatus);
  const gpuLabel = shape ? formatGpuConfig(shape) : "";
  const cpuMem = shape ? formatCpuMemory(shape) : "";
  const sshKey = record
    ? DEFAULT_SSH_KEYS.find((k) => k.id === record.form.sshKeyId)
    : undefined;

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={record.form.instanceName}
        crumbs={[
          { label: t("crumbs.compute"), href: "/compute/instances" },
          { label: record.form.instanceName },
        ]}
        title={record.form.instanceName}
        subtitle={t("subtitle", {
          id: record.id,
          shape: shape?.displayName ?? record.form.shapeId,
          gpu: gpuLabel,
          cpuMemory: cpuMem,
        })}
        action={
          <ComputeStatusBadge status={record.lifecycleStatus} label={tStatus(statusKey)} />
        }
      />

      <CopyToast
        open={copyToast}
        title={t("copyIdToast")}
        onDismiss={() => setCopyToast(false)}
      />

      {record.lifecycleStatus === "PROVISIONING" ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-100">
          <span>{t("provisioningBanner")}</span>
          <Link
            href={`/compute/instances/${instanceId}/provisioning`}
            className={appCompactPrimaryButtonClass}
          >
            {t("viewProvisioning")}
          </Link>
        </div>
      ) : null}

      <ComputeInstanceActionToolbar
        record={record}
        onCopyId={onCopyId}
        onRefresh={() => void onRefresh()}
        refreshing={refreshing}
      />

      <Tabs value={tab} onValueChange={onTabChange} className="mt-6">
        <TabsList
          variant="line"
          className="mb-4 w-full min-w-0 flex-nowrap justify-start gap-0 overflow-x-auto overflow-y-hidden no-scrollbar"
        >
          <TabsTrigger value="overview">{tTabs("overview")}</TabsTrigger>
          <TabsTrigger value="monitoring">{tTabs("monitoring")}</TabsTrigger>
          <TabsTrigger value="networking">{tTabs("networking")}</TabsTrigger>
          <TabsTrigger value="storage">{tTabs("storage")}</TabsTrigger>
          <TabsTrigger value="access">{tTabs("access")}</TabsTrigger>
          <TabsTrigger value="activity">{tTabs("activity")}</TabsTrigger>
        </TabsList>

        {refreshing ? (
          <ComputeDetailsContentSkeleton />
        ) : (
          <>
            <TabsContent value="overview">
              <OverviewTab record={record} onNavigateTab={navigateTab} />
            </TabsContent>
            <TabsContent value="monitoring" className="min-w-0 overflow-visible">
              <MonitoringTab record={record} />
            </TabsContent>
            <TabsContent value="networking">
              <NetworkingTab record={record} />
            </TabsContent>
            <TabsContent value="storage">
              <StorageTab record={record} />
            </TabsContent>
            <TabsContent value="access">
              <AccessTab
                record={record}
                sshKey={sshKey}
                onNavigateTab={navigateTab}
              />
            </TabsContent>
            <TabsContent value="activity">
              <ActivityTab record={record} />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}