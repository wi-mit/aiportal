"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import ProvisioningSuccessDialog from "@/components/common/provisioning/provisioning-success-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import ServiceRestartConfirmDialog from "./service-restart-confirm-dialog";
import ServiceRestartProgressDialog from "./service-restart-progress-dialog";
import type { useServiceRestartFlow } from "./use-service-restart-flow";

type RestartFlow = ReturnType<typeof useServiceRestartFlow>;

interface ServiceRestartFlowDialogsProps {
  flow: RestartFlow;
}

export default function ServiceRestartFlowDialogs({ flow }: ServiceRestartFlowDialogsProps) {
  const t = useTranslations("common.serviceRestart");
  const meta = flow.meta;

  if (!meta && !flow.confirmOpen) {
    return null;
  }

  const successDescription = meta ? t(`successByKind.${meta.kind}`) : "";

  return (
    <>
      <ServiceRestartConfirmDialog
        open={flow.confirmOpen}
        resourceName={meta?.resourceName}
        onOpenChange={flow.cancelRestartConfirm}
        onConfirm={flow.confirmRestart}
        pending={flow.busy}
      />

      {meta ? (
        <>
          <ServiceRestartProgressDialog
            open={flow.progressOpen}
            resourceName={meta.resourceName}
            resourceMeta={meta.resourceMeta}
            stageIndex={flow.stageIndex}
            running={flow.running}
          />

          <ProvisioningSuccessDialog
            open={flow.successOpen}
            onOpenChange={flow.closeSuccess}
            title={t("successTitle")}
            description={successDescription}
            rows={meta.rows}
            footer={
              <Button
                type="button"
                className={cn(appPrimaryButtonClass, "w-full justify-center")}
                onClick={() => flow.closeSuccess(false)}
              >
                {t("done")}
              </Button>
            }
          />
        </>
      ) : null}
    </>
  );
}