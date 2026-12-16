"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import KeyValueRow from "@/components/common/key-value-row";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ArrowRightIcon, ChevronDownIcon, PlayIcon } from "@/icons";
import { cn } from "@/utils";
import { useWatch, type Control } from "react-hook-form";
import { useTranslations } from "next-intl";
import {
  getOffering,
  getRegionLabel,
  totalVramGb,
} from "../lib/compatibility";
import {
  DEFAULT_SECURITY_GROUPS,
  DEFAULT_SSH_KEYS,
  MOCK_ORGANIZATION,
  MOCK_PROJECTS,
  STORAGE_TYPES,
} from "../mock/catalog";
import {
  getConnectionMethod,
  getSubnetById,
  getVpcById,
  resolvePublicIpMode,
} from "../lib/network-configuration";
import { getResolvedEnvironmentDisplay } from "../lib/environment-configuration";
import { additionalVolumeCapacityGb } from "../lib/storage-configuration";
import type { GpuInstanceFormSchema } from "../lib/schema";
import EstimatedCostSummary from "./estimated-cost-summary";
import { Button } from "@/components/ui/button";
import {
  gpuBrandOutlineActionClass,
  gpuPrimaryActionClass,
} from "./gpu-button-classes";
import { Link } from "@/i18n/navigation";
import { useState } from "react";
import type { WizardStepId } from "../lib/schema";

interface GpuConfigurationSummaryProps {
  control: Control<GpuInstanceFormSchema>;
  className?: string;
  sticky?: boolean;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: WizardStepId;
  onContinue?: () => void;
  onLaunch?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  cancelHref?: string;
  onCancel?: () => void;
}

const workloadLabelKey: Record<
  NonNullable<GpuInstanceFormSchema["workloadType"]>,
  string
> = {
  ai_training: "training",
  ai_inference: "inference",
  development: "development",
  general: "general",
  "": "",
};

function displayOrNot(value: string | number | undefined | null, notSelected: string) {
  if (value === undefined || value === null || value === "") {
    return notSelected;
  }
  return String(value);
}

export default function GpuConfigurationSummary({
  control,
  className,
  sticky = true,
  stepIndex,
  stepTotal,
  currentStepId,
  onContinue,
  onLaunch,
  continueDisabled,
  nextStepLabel,
  onSaveDraft,
  cancelHref,
  onCancel,
}: GpuConfigurationSummaryProps) {
  const tSummary = useTranslations("gpuInstances.wizard.summary");
  const tWizard = useTranslations("gpuInstances.wizard");
  const values = useWatch({ control }) as GpuInstanceFormSchema;
  const notSelected = tSummary("notSelected");
  const [mobileOpen, setMobileOpen] = useState(false);

  const offering = getOffering(values.gpuOfferingId ?? "");
  const project = MOCK_PROJECTS.find((p) => p.id === values.projectId)?.name;
  const { entry: envEntry, version: envVersion } = getResolvedEnvironmentDisplay(values);
  const envDisplayName = envEntry?.displayName;
  const osSummary = envEntry
    ? `${envEntry.osName} ${envEntry.osVersion}`
    : notSelected;
  const bootType = STORAGE_TYPES.find((s) => s.id === values.bootDiskTypeId)?.label;
  const vpc = getVpcById(values.vpcId ?? "")?.displayName;
  const subnet = getSubnetById(values.subnetId ?? "")?.displayName;
  const publicMode = resolvePublicIpMode(values);
  const connectionMethod = getConnectionMethod(values);
  const sgLabel =
    DEFAULT_SECURITY_GROUPS.find((g) => g.id === values.securityGroupId)?.name ??
    values.securityGroupId;
  const sshKeyLabel =
    DEFAULT_SSH_KEYS.find((k) => k.id === values.sshKeyId)?.name ?? values.sshKeyId;
  const profile = offering?.supportedComputeProfiles.find(
    (p) => p.id === values.computeProfileId,
  );
  const workloadKey = workloadLabelKey[values.workloadType ?? ""];
  const workloadLabel =
    workloadKey && values.workloadType
      ? tSummary(`workloads.${workloadKey}` as "workloads.training")
      : notSelected;
  const displayNameSummary = values.displayName?.trim()
    ? values.displayName.trim()
    : notSelected;

  const content = (
    <div className="space-y-2.5">
      <KeyValueRow
        label={tSummary("instanceName")}
        value={displayOrNot(values.instanceName, notSelected)}
      />
      <KeyValueRow label={tSummary("displayName")} value={displayNameSummary} />
      <KeyValueRow
        label={tSummary("organization")}
        value={MOCK_ORGANIZATION.name}
      />
      <KeyValueRow label={tSummary("project")} value={project ?? notSelected} />
      <KeyValueRow
        label={tSummary("region")}
        value={
          values.regionId ? getRegionLabel(values.regionId) : notSelected
        }
      />
      <KeyValueRow label={tSummary("workloadType")} value={workloadLabel} />
      <KeyValueRow
        label={tSummary("gpuPlan")}
        value={
          offering
            ? profile?.name
              ? `${offering.name} · ${profile.name}`
              : offering.name
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("gpuQuantity")}
        value={
          values.gpuOfferingId
            ? String(values.gpuQuantity)
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("vcpuRam")}
        value={
          profile
            ? `${profile.vcpu} vCPU · ${profile.ramGb} GB RAM`
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("vram")}
        value={
          offering && values.gpuOfferingId
            ? tSummary("vramDetail", {
                perGpu: offering.vramGb,
                total: totalVramGb(values),
              })
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("allocationType")}
        value={
          values.allocationType
            ? tSummary(`allocation.${values.allocationType}` as "allocation.ON_DEMAND")
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("environment")}
        value={envDisplayName ?? notSelected}
      />
      <KeyValueRow label={tSummary("os")} value={osSummary} />
      <KeyValueRow
        label={tSummary("environmentVersion")}
        value={envVersion?.label ?? notSelected}
      />
      <KeyValueRow
        label={tSummary("cuda")}
        value={envVersion?.cudaVersion ?? envEntry?.cudaVersion ?? notSelected}
      />
      <KeyValueRow
        label={tSummary("aiFramework")}
        value={envEntry?.frameworkName ?? tSummary("frameworkNone")}
      />
      <KeyValueRow
        label={tSummary("bootDisk")}
        value={
          values.imageId && values.bootDiskTypeId
            ? `${values.bootDiskSizeGb} GB · ${bootType ?? ""}`
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("extraVolumes")}
        value={
          values.additionalVolumes?.length
            ? String(values.additionalVolumes.length)
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("additionalStorage")}
        value={
          values.additionalVolumes?.length
            ? `${additionalVolumeCapacityGb(values)} GB`
            : notSelected
        }
      />
      <KeyValueRow label={tSummary("network")} value={vpc ?? notSelected} />
      <KeyValueRow label={tSummary("subnet")} value={subnet ?? notSelected} />
      <KeyValueRow
        label={tSummary("privateIp")}
        value={
          values.privateIpMode === "MANUAL" && values.manualPrivateIp
            ? values.manualPrivateIp
            : values.subnetId
              ? tSummary("privateIpAuto")
              : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("publicIp")}
        value={
          publicMode === "NONE"
            ? tSummary("publicIpOff")
            : publicMode === "RESERVED"
              ? tSummary("publicIpReserved")
              : tSummary("publicIpOn")
        }
      />
      <KeyValueRow
        label={tSummary("securityGroup")}
        value={values.securityGroupId ? sgLabel || notSelected : notSelected}
      />
      <KeyValueRow
        label={tSummary("sshAccess")}
        value={
          values.sshKeyId && values.sshUsername
            ? `${values.sshUsername} · ${sshKeyLabel}`
            : notSelected
        }
      />
      <KeyValueRow
        label={tSummary("connectionMethod")}
        value={
          connectionMethod === "PUBLIC_SSH"
            ? tSummary("connectionPublic")
            : connectionMethod === "PRIVATE_SSH"
              ? tSummary("connectionPrivate")
              : connectionMethod === "SSH_NOT_PERMITTED"
                ? tSummary("connectionBlocked")
                : notSelected
        }
      />
      <EstimatedCostSummary values={values} compact currentStepId={currentStepId} />
      <p className="text-xs leading-snug text-muted-foreground">
        {tSummary("footerNote")}
      </p>
      {onContinue || onLaunch || onSaveDraft || cancelHref || onCancel ? (
        <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-800">
          {onContinue || onLaunch ? (
            currentStepId === "review" ? (
              <Button
                type="button"
                className={cn(gpuPrimaryActionClass, "hidden w-full xl:inline-flex")}
                onClick={onLaunch}
                disabled={continueDisabled}
              >
                <PlayIcon className="size-4" />
                {tWizard("launch")}
              </Button>
            ) : (
              <Button
                type="button"
                className={cn(gpuPrimaryActionClass, "hidden w-full xl:inline-flex")}
                onClick={onContinue}
                disabled={continueDisabled}
              >
                {nextStepLabel ?? tWizard("continue")}
                <ArrowRightIcon className="size-4 rtl:rotate-180" aria-hidden />
              </Button>
            )
          ) : null}
          {onSaveDraft || cancelHref || onCancel ? (
            <div className="hidden grid-cols-2 gap-2 xl:grid">
              {onSaveDraft ? (
                <Button
                  type="button"
                  className={cn(gpuBrandOutlineActionClass, "w-full")}
                  onClick={onSaveDraft}
                >
                  {tWizard("saveAsDraft")}
                </Button>
              ) : null}
              {onCancel ? (
                <Button
                  type="button"
                  className={cn(gpuBrandOutlineActionClass, "w-full")}
                  onClick={onCancel}
                >
                  {tWizard("cancel")}
                </Button>
              ) : cancelHref ? (
                <Link
                  href={cancelHref}
                  className={cn(gpuBrandOutlineActionClass, "w-full")}
                >
                  {tWizard("cancel")}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return (
  <>
    <section
      className={cn(
        "hidden overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3 xl:block",
        sticky && "xl:sticky xl:top-4",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-brand-emphasis">
          {tSummary("title")}
        </h2>
        {stepIndex != null && stepTotal != null ? (
          <Badge {...appWizardMetaBadgeProps} className="shrink-0">
            {tWizard("stepOfTotal", {
              current: stepIndex + 1,
              total: stepTotal,
            })}
          </Badge>
        ) : null}
      </div>
      <div className="p-4">{content}</div>
    </section>

    <Collapsible
      open={mobileOpen}
      onOpenChange={setMobileOpen}
      className="xl:hidden"
    >
      <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-brand-200">
        {tSummary("title")}
        <ChevronDownIcon
          className={cn(
            "size-4 transition-transform",
            mobileOpen && "rotate-180",
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3 rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
        {content}
      </CollapsibleContent>
    </Collapsible>
  </>
  );
}
