"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useTranslations } from "next-intl";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import { PROVISIONING_FINAL_PAUSE_MS } from "@/lib/provisioning-demo-timing";
import {
  SERVICE_RESTART_STAGE_IDS,
  SERVICE_RESTART_STAGE_MS,
} from "@/lib/service-restart-stages";
import { useCallback, useState } from "react";
import ManageAuxiliaryCards from "./auxiliary-cards";
import ManageInstancesTable from "./instances-table";
import InstancesToolbar from "./instances-toolbar";
import ManageSuccessBanner from "./success-banner";
import SelectedInstancePanel from "./selected-instance-panel";
import StopInstanceDialog from "./stop-instance-dialog";

export default function ManageElasticInstances() {
  const t = useTranslations("manageElasticInstances");
  const tSelected = useTranslations("manageElasticInstances.selected");
  const [showBanner, setShowBanner] = useState(true);
  const [stopOpen, setStopOpen] = useState(false);
  const restartFlow = useServiceRestartFlow();

  const handleRestart = useCallback(() => {
    const restartMs =
      SERVICE_RESTART_STAGE_MS * SERVICE_RESTART_STAGE_IDS.length + PROVISIONING_FINAL_PAUSE_MS;
    restartFlow.promptRestart({
      kind: "elasticInstance",
      resourceName: tSelected("title"),
      resourceMeta: tSelected("meta"),
      rows: [
        { label: tSelected("specProject"), value: tSelected("specProjectValue") },
        { label: tSelected("specGpu"), value: tSelected("specGpuValue") },
        {
          label: tSelected("statusLabel"),
          value: tSelected("statusRunning"),
        },
      ],
      run: async () => {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, restartMs);
        });
      },
    });
  }, [restartFlow, tSelected]);

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.elasticCompute"), href: "/elastic-compute/manage-instances" },
          { label: t("crumbs.manage") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link
            href="/elastic-compute/create-instance"
            className={appHeroPrimaryActionClass}
          >
            <PlusIcon className="size-4" />
            {t("createInstance")}
          </Link>
        }
      />

      <ManageSuccessBanner open={showBanner} onDismiss={() => setShowBanner(false)} />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
          <InstancesToolbar />
          <ManageInstancesTable />
          <ManageAuxiliaryCards />
        </div>
        <SelectedInstancePanel
          onStopClick={() => setStopOpen(true)}
          onRestartClick={handleRestart}
          restartBusy={restartFlow.busy}
        />
      </div>

      <ServiceRestartFlowDialogs flow={restartFlow} />
      <StopInstanceDialog open={stopOpen} onOpenChange={setStopOpen} />
    </div>
  );
}
