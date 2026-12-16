"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { gpuCompactPrimaryActionClass } from "../shared/gpu-button-classes";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { useGpuInstancesStore } from "../hooks/use-gpu-instances-store";
import { formatGpuConfig, formatRegion } from "../lib/format-instance";
import { getOffering } from "../lib/compatibility";
import { getInstanceDisplayName } from "../lib/instance-record";
import GpuInstanceStatusBadge from "../shared/gpu-instance-status-badge";
import InlineToast from "../shared/inline-toast";
import InstanceActionToolbar from "./instance-action-toolbar";
import ConnectDialog from "./connect-dialog";
import ViewConfigDialog from "./view-config-dialog";
import EditDisplayNameDialog from "./edit-display-name-dialog";
import OverviewTab from "./tabs/overview-tab";
import MonitoringTab from "./tabs/monitoring-tab";
import StorageTab from "./tabs/storage-tab";
import NetworkingTab from "./tabs/networking-tab";
import AccessTab from "./tabs/access-tab";
import EndpointsTab from "./tabs/endpoints-tab";
import ActivityTab from "./tabs/activity-tab";
import { GPU_DETAILS_TABS, parseDetailsTab, type GpuDetailsTab } from "./types";

interface GpuInstanceDetailsProps {
  instanceId: string;
}

export default function GpuInstanceDetails({ instanceId }: GpuInstanceDetailsProps) {
  const t = useTranslations("gpuInstances.details");
  const tStatus = useTranslations("gpuInstances.status");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { getInstance, hydrated, sshKeys, securityGroups } = useGpuInstancesStore();

  const tab = parseDetailsTab(searchParams.get("tab"));

  const [connectOpen, setConnectOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [displayNameOpen, setDisplayNameOpen] = useState(false);
  const [copyToast, setCopyToast] = useState(false);

  const instance = getInstance(instanceId);

  const navigateTab = useCallback(
    (next: GpuDetailsTab) => {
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
    if (GPU_DETAILS_TABS.includes(value as GpuDetailsTab)) {
      navigateTab(value as GpuDetailsTab);
    }
  };

  const onCopyId = async () => {
    if (!instance) {
      return;
    }
    try {
      await navigator.clipboard.writeText(instance.id);
      setCopyToast(true);
    } catch {
      /* ignore */
    }
  };

  if (!hydrated) {
    return null;
  }

  if (!instance) {
    return (
      <SectionCard title={t("notFoundTitle")} description={t("notFoundBody")}>
        <p className="text-sm text-gray-500">{t("notFoundBody")}</p>
      </SectionCard>
    );
  }

  const offering = getOffering(instance.form.gpuOfferingId);
  const displayName = getInstanceDisplayName(instance);
  const ssh = sshKeys.find((k) => k.id === instance.form.sshKeyId);

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          {
            label: t("crumbs.gpuInstances"),
            href: "/infrastructure/gpu-instances",
          },
          { label: displayName },
        ]}
        title={displayName}
        subtitle={t("subtitle", {
          id: instance.id,
          gpu: offering?.name ?? "",
          region: formatRegion(instance),
          config: formatGpuConfig(instance),
        })}
        action={
          <GpuInstanceStatusBadge
            status={instance.status}
            label={tStatus(instance.status)}
          />
        }
      />

      <InlineToast
        open={copyToast}
        title={t("copyIdToast")}
        onDismiss={() => setCopyToast(false)}
      />

      {instance.status === "provisioning" ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-100">
          <span>{t("provisioningBanner")}</span>
          <Link
            href={`/infrastructure/gpu-instances/${instance.id}/provisioning`}
            className={gpuCompactPrimaryActionClass}
          >
            {t("viewProvisioning")}
          </Link>
        </div>
      ) : null}

      <InstanceActionToolbar
        record={instance}
        onConnect={() => setConnectOpen(true)}
        onCopyId={onCopyId}
        onViewConfig={() => setConfigOpen(true)}
        onEditDisplayName={() => setDisplayNameOpen(true)}
        onDeleted={() => router.push("/infrastructure/gpu-instances")}
      />
      <div className="mt-3">
        <Link
          href={`/billing/cost-usage?resourceId=${instance.id}`}
          className="text-brand-emphasis text-sm hover:underline"
        >
          View Usage & Cost
        </Link>
      </div>

      <Tabs value={tab} onValueChange={onTabChange} className="mt-6">
        <TabsList
          variant="line"
          className="mb-4 w-full min-w-0 flex-nowrap justify-start gap-0 overflow-x-auto overflow-y-hidden no-scrollbar"
        >
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="monitoring">{t("tabs.monitoring")}</TabsTrigger>
          <TabsTrigger value="storage">{t("tabs.storage")}</TabsTrigger>
          <TabsTrigger value="networking">{t("tabs.networking")}</TabsTrigger>
          <TabsTrigger value="access">{t("tabs.access")}</TabsTrigger>
          <TabsTrigger value="endpoints">{t("tabs.endpoints")}</TabsTrigger>
          <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <OverviewTab
            record={instance}
            securityGroups={securityGroups}
            onNavigateTab={navigateTab}
          />
        </TabsContent>
        <TabsContent value="monitoring" className="min-w-0 overflow-visible">
          <MonitoringTab record={instance} />
        </TabsContent>
        <TabsContent value="storage">
          <StorageTab record={instance} />
        </TabsContent>
        <TabsContent value="networking">
          <NetworkingTab record={instance} securityGroups={securityGroups} />
        </TabsContent>
        <TabsContent value="access">
          <AccessTab
            record={instance}
            sshKey={ssh}
            securityGroups={securityGroups}
            onNavigateTab={navigateTab}
          />
        </TabsContent>
        <TabsContent value="endpoints">
          <EndpointsTab record={instance} />
        </TabsContent>
        <TabsContent value="activity">
          <ActivityTab record={instance} />
        </TabsContent>
      </Tabs>

      <ConnectDialog
        open={connectOpen}
        onOpenChange={setConnectOpen}
        record={instance}
        sshKey={ssh}
        securityGroups={securityGroups}
      />
      <ViewConfigDialog
        open={configOpen}
        onOpenChange={setConfigOpen}
        record={instance}
        securityGroups={securityGroups}
      />
      <EditDisplayNameDialog
        open={displayNameOpen}
        onOpenChange={setDisplayNameOpen}
        record={instance}
      />
    </div>
  );
}