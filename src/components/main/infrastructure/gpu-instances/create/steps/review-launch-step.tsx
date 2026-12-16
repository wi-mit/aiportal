"use client";

import SectionCard from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertIcon,
  BanknoteUndoIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CloudShellIcon,
  ComputeCpuIcon,
  DatabaseIcon,
  GlobeIcon,
  InfoCircleIcon,
  PencilIcon,
  ServerStackIcon,
  ShieldCheckIcon,
} from "@/icons";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useGpuWizardNav } from "../gpu-wizard-nav";
import { useMemo, type ReactNode } from "react";
import type { GpuInstanceFormSchema, WizardStepId } from "../../lib/schema";
import {
  getOffering,
  getRegionLabel,
  totalVramGb,
} from "../../lib/compatibility";
import {
  MOCK_ORGANIZATION,
  MOCK_PROJECTS,
  STORAGE_TYPES,
} from "../../mock/catalog";
import { useGpuInstancesStore } from "../../hooks/use-gpu-instances-store";
import { usePrimarySectionCardProps } from "../gpu-wizard-presentation";
import { buildGpuReviewResult, type ReviewIssue } from "../../lib/review-configuration";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatDemoZeroUsd, SHOW_WIZARD_ESTIMATED_BILLING } from "@/lib/demo-pricing";
import { buildGpuPricingEstimate } from "../../lib/pricing-line-items";
import {
  getResolvedEnvironmentDisplay,
  getMinimumBootDiskGb,
} from "../../lib/environment-configuration";
import { getRegionOfferingView, getRemainingOrgGpuQuota } from "../../lib/gpu-configuration";
import { additionalVolumeCapacityGb } from "../../lib/storage-configuration";
import {
  deriveNetworkAccessMode,
  getConnectionMethod,
  getSubnetById,
  getVpcById,
  resolvePublicIpMode,
} from "../../lib/network-configuration";
import { endpointPublicUrl } from "../../lib/endpoint-configuration";
import { MOCK_TLS_CERTIFICATES } from "../../mock/catalog";

interface ReviewLaunchStepProps {
  onEditStep: (step: WizardStepId) => void;
}

const workloadKeys: Record<
  NonNullable<GpuInstanceFormSchema["workloadType"]>,
  string
> = {
  ai_training: "training",
  ai_inference: "inference",
  development: "development",
  general: "general",
  "": "",
};

export default function ReviewLaunchStep({ onEditStep }: ReviewLaunchStepProps) {
  const t = useTranslations("gpuInstances.wizard.review");
  const tSummary = useTranslations("gpuInstances.wizard.summary");
  const tCompact = useTranslations("gpuInstances.wizard.compactSummary");
  const primarySection = usePrimarySectionCardProps(t("title"), t("description"));
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<GpuInstanceFormSchema>();
  const values = watch();
  const { securityGroups, sshKeys } = useGpuInstancesStore();

  const review = useMemo(
    () => buildGpuReviewResult(values, securityGroups),
    [values, securityGroups],
  );
  const pricing = useMemo(() => buildGpuPricingEstimate(values), [values]);

  const offering = getOffering(values.gpuOfferingId);
  const profile = offering?.supportedComputeProfiles.find(
    (p) => p.id === values.computeProfileId,
  );
  const gpuView = offering
    ? getRegionOfferingView(offering, values.regionId)
    : null;
  const { entry: envEntry, version: envVersion } = getResolvedEnvironmentDisplay(values);
  const bootType = STORAGE_TYPES.find((s) => s.id === values.bootDiskTypeId)?.label;
  const vpc = getVpcById(values.vpcId);
  const subnet = getSubnetById(values.subnetId);
  const selectedSg = securityGroups.find((g) => g.id === values.securityGroupId);
  const sshKey = sshKeys.find((k) => k.id === values.sshKeyId);
  const publicMode = resolvePublicIpMode(values);
  const accessMode = deriveNetworkAccessMode(values);
  const connectionMethod = getConnectionMethod(values, securityGroups);
  const workloadKey = workloadKeys[values.workloadType ?? ""];
  const workloadLabel =
    workloadKey && values.workloadType
      ? tSummary(`workloads.${workloadKey}` as "workloads.training")
      : t("notSpecified");

  const privateSshReady =
    connectionMethod === "PRIVATE_SSH" && values.securityGroupId === "ssh-restricted";
  const sshStatus =
    connectionMethod === "SSH_NOT_PERMITTED"
      ? t("sshStatusBlocked")
      : privateSshReady
        ? t("sshStatusReady")
        : connectionMethod === "PRIVATE_SSH"
          ? t("sshStatusPrivate")
          : connectionMethod === "PUBLIC_SSH"
            ? t("sshStatusReady")
            : "—";

  const sshStatusClass = privateSshReady
    ? "text-brand-cyan-600 dark:text-brand-cyan-400"
    : sshStatusTone(connectionMethod);
  const displayName = values.displayName?.trim() || values.instanceName || "—";
  const instanceDigest = `${displayName} · ${getRegionLabel(values.regionId)}`;
  const gpuDigest = offering
    ? `${offering.name} · ${values.gpuQuantity} GPU${profile ? ` · ${profile.name}` : ""}`
    : "—";
  const envDigest = envEntry
    ? `${envEntry.displayName} · ${envEntry.osName}`
    : "—";
  const storageDigest = `${values.bootDiskSizeGb} GB · ${bootType ?? "—"} · ${
    values.bootDeleteWithInstance
      ? t("fields.deleteWithInstance")
      : t("fields.retainVolume")
  }`;
  const networkDigest = `${vpc?.displayName ?? "—"} · ${sshStatus}`;
  const endpointDigest = values.endpointEnabled
    ? values.endpointHostname || "—"
    : t("endpointSkipped");

  return (
    <div className="space-y-3">
      <SectionCard
        title={primarySection.title}
        description={primarySection.description}
        className={primarySection.className}
        compact={primarySection.compact}
      >
        <ConfigurationStatusPanel review={review} onEditStep={onEditStep} t={t} />

        <QuickOverview
          values={values}
          offering={offering}
          profile={profile}
          envEntry={envEntry}
          envVersion={envVersion}
          bootType={bootType}
          vpc={vpc}
          accessMode={accessMode}
          sshStatus={sshStatus}
          t={t}
          tCompact={tCompact}
        />

        <section className="mt-6 space-y-2">
          <div>
            <h3 className="text-sm font-semibold text-brand-emphasis">
              {t("detailedReviewTitle")}
            </h3>
            <p className="text-muted-foreground-xs">
              {t("detailedReviewDescription")}
            </p>
          </div>
          <div className="divide-y divide-gray-100 overflow-hidden rounded-md border border-gray-200 dark:divide-gray-800 dark:border-gray-700">
            <ReviewAccordionItem
              icon={ServerStackIcon}
              title={t("sections.instance")}
              digest={instanceDigest}
              step="basic"
              onEdit={onEditStep}
              editLabel={t("edit")}
              viewDetailsLabel={t("viewDetails")}
              summary={
                <ReviewFieldGrid>
                  <ReviewField label={t("fields.displayName")} value={displayName} />
                  <ReviewField label={t("fields.region")} value={getRegionLabel(values.regionId)} />
                  <ReviewField label={t("fields.workload")} value={workloadLabel} />
                </ReviewFieldGrid>
              }
              details={
                <ReviewFieldGrid>
                  <ReviewField label={t("fields.instanceName")} value={values.instanceName || "—"} />
                  <ReviewField label={t("fields.organization")} value={MOCK_ORGANIZATION.name} />
                  <ReviewField
                    label={t("fields.project")}
                    value={MOCK_PROJECTS.find((p) => p.id === values.projectId)?.name ?? "—"}
                  />
                  {values.description?.trim() ? (
                    <ReviewField
                      label={t("fields.description")}
                      value={values.description}
                      className="sm:col-span-2"
                    />
                  ) : null}
                </ReviewFieldGrid>
              }
            />

            <ReviewAccordionItem
              icon={ComputeCpuIcon}
              title={t("sections.compute")}
              digest={gpuDigest}
              step="gpu"
              onEdit={onEditStep}
              editLabel={t("edit")}
              viewDetailsLabel={t("viewDetails")}
              summary={
                <ReviewFieldGrid>
                  <ReviewField
                    label={t("fields.gpu")}
                    value={offering ? `${offering.name} · ${values.gpuQuantity} GPU` : "—"}
                  />
                  <ReviewField
                    label={t("fields.compute")}
                    value={
                      profile
                        ? `${profile.name} · ${profile.vcpu} vCPU · ${profile.ramGb} GB RAM`
                        : "—"
                    }
                  />
                  <ReviewField
                    label={t("fields.allocation")}
                    value={tSummary(`allocation.${values.allocationType}` as "allocation.ON_DEMAND")}
                  />
                </ReviewFieldGrid>
              }
              details={
                <ReviewFieldGrid>
                  <ReviewField label={t("fields.manufacturer")} value={offering?.manufacturer ?? "—"} />
                  <ReviewField
                    label={t("fields.vramPerGpu")}
                    value={offering ? `${offering.vramGb} GB` : "—"}
                  />
                  <ReviewField label={t("fields.vramTotal")} value={`${totalVramGb(values)} GB`} />
                  <ReviewField label={t("fields.capacity")} value={gpuView?.availability ?? "—"} />
                  <ReviewField
                    label={t("fields.quota")}
                    value={t("fields.quotaValue", {
                      selected: values.gpuQuantity,
                      remaining: getRemainingOrgGpuQuota(),
                    })}
                  />
                </ReviewFieldGrid>
              }
            />

            <ReviewAccordionItem
              icon={CloudShellIcon}
              title={t("sections.environment")}
              digest={envDigest}
              step="environment"
              onEdit={onEditStep}
              editLabel={t("edit")}
              viewDetailsLabel={t("viewDetails")}
              summary={
                <ReviewFieldGrid>
                  <ReviewField label={t("fields.bootImage")} value={envEntry?.displayName ?? "—"} />
                  <ReviewField
                    label={t("fields.os")}
                    value={envEntry ? `${envEntry.osName} ${envEntry.osVersion}` : "—"}
                  />
                  <ReviewField label={t("fields.cuda")} value={envVersion?.cudaVersion ?? "—"} />
                </ReviewFieldGrid>
              }
              details={
                <ReviewFieldGrid>
                  <ReviewField
                    label={t("fields.envType")}
                    value={values.environmentType.replace(/_/g, " ") || "—"}
                  />
                  <ReviewField label={t("fields.version")} value={envVersion?.label ?? "—"} />
                  <ReviewField label={t("fields.imageId")} value={values.environmentImageId || "—"} />
                  <ReviewField
                    label={t("fields.framework")}
                    value={envEntry?.frameworkName ?? tSummary("frameworkNone")}
                  />
                </ReviewFieldGrid>
              }
            />

            <ReviewAccordionItem
              icon={DatabaseIcon}
              title={t("sections.storage")}
              digest={storageDigest}
              step="storage"
              onEdit={onEditStep}
              editLabel={t("edit")}
              viewDetailsLabel={t("viewDetails")}
              summary={
                <ReviewFieldGrid>
                  <ReviewField
                    label={t("fields.boot")}
                    value={`${values.bootDiskSizeGb} GB · ${bootType ?? "—"}`}
                  />
                  <ReviewField
                    label={t("fields.bootRetention")}
                    value={
                      values.bootDeleteWithInstance
                        ? t("fields.deleteWithInstance")
                        : t("fields.retainVolume")
                    }
                  />
                  <ReviewField
                    label={t("fields.extraCapacity")}
                    value={
                      values.additionalVolumes.length === 0
                        ? t("noExtraVolumes")
                        : `${values.additionalVolumes.length} volume(s) · ${additionalVolumeCapacityGb(values)} GB`
                    }
                  />
                </ReviewFieldGrid>
              }
              details={
                <>
                  <ReviewFieldGrid>
                    <ReviewField label={t("fields.bootDiskName")} value={values.bootDiskName || "—"} />
                    <ReviewField
                      label={t("fields.minBoot")}
                      value={
                        getMinimumBootDiskGb(values) != null
                          ? `${getMinimumBootDiskGb(values)} GB`
                          : "—"
                      }
                    />
                  </ReviewFieldGrid>
                  {values.additionalVolumes.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-300">
                      {values.additionalVolumes.map((vol) => (
                        <li key={vol.id}>
                          {vol.name || vol.existingVolumeId} · {vol.sizeGb} GB
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <p className="mt-2 text-muted-foreground-xs">{t("storageNotice")}</p>
                </>
              }
            />

            <ReviewAccordionItem
              icon={ShieldCheckIcon}
              title={t("sections.network")}
              digest={networkDigest}
              step="network"
              onEdit={onEditStep}
              editLabel={t("edit")}
              viewDetailsLabel={t("viewDetails")}
              summary={
                <ReviewFieldGrid>
                  <ReviewField label={t("fields.vpc")} value={vpc?.displayName ?? "—"} />
                  <ReviewField label={t("fields.subnet")} value={subnet?.displayName ?? "—"} />
                  <ReviewField
                    label={t("fields.connection")}
                    value={
                      accessMode === "PUBLIC_SSH"
                        ? tCompact("networkPublic")
                        : tCompact("networkPrivate")
                    }
                  />
                  <ReviewField
                    label={t("fields.ssh")}
                    value={sshStatus}
                    valueClassName={sshStatusClass}
                  />
                </ReviewFieldGrid>
              }
              details={
                <ReviewFieldGrid>
                  <ReviewField
                    label={t("fields.publicIp")}
                    value={publicMode === "NONE" ? t("no") : t("yes")}
                  />
                  <ReviewField label={t("fields.securityGroup")} value={selectedSg?.name ?? "—"} />
                  <ReviewField
                    label={t("fields.sshKey")}
                    value={sshKey ? `${values.sshUsername} · ${sshKey.name}` : "—"}
                  />
                  {subnet ? (
                    <ReviewField label={t("fields.subnet")} value={subnet.cidr} />
                  ) : null}
                </ReviewFieldGrid>
              }
            />

            <ReviewAccordionItem
              icon={GlobeIcon}
              title={t("sections.endpoint")}
              digest={endpointDigest}
              step="endpoint"
              onEdit={onEditStep}
              editLabel={t("edit")}
              viewDetailsLabel={t("viewDetails")}
              summary={
                values.endpointEnabled ? (
                  <ReviewFieldGrid>
                    <ReviewField label={t("fields.endpointHost")} value={values.endpointHostname ?? "—"} />
                    <ReviewField
                      label={t("fields.endpointTls")}
                      value={values.endpointTlsMode || "MANAGED"}
                    />
                    <ReviewField
                      label={t("fields.endpointUrl")}
                      value={`${endpointPublicUrl(values.endpointHostname ?? "")} (${t("fields.urlPending")})`}
                      className="sm:col-span-2"
                    />
                  </ReviewFieldGrid>
                ) : (
                  <p className="text-sm text-gray-600 dark:text-gray-300">{t("endpointNotConfigured")}</p>
                )
              }
              details={
                values.endpointEnabled ? (
                  <ReviewFieldGrid>
                    <ReviewField label={t("fields.endpointName")} value={values.endpointName ?? "—"} />
                    <ReviewField
                      label={t("fields.endpointPort")}
                      value={String(values.endpointApplicationPort ?? "—")}
                    />
                    <ReviewField label={t("fields.backend")} value={values.endpointBackendProtocol} />
                    {values.endpointTlsMode === "EXISTING" ? (
                      <ReviewField
                        label={t("fields.endpointCert")}
                        value={
                          MOCK_TLS_CERTIFICATES.find((c) => c.id === values.endpointCertificateId)
                            ?.name ?? "—"
                        }
                      />
                    ) : null}
                  </ReviewFieldGrid>
                ) : undefined
              }
            />
          </div>
        </section>

        {SHOW_WIZARD_ESTIMATED_BILLING ? (
          <section className="mt-6 space-y-3">
            <div className="flex items-center gap-2">
              <BanknoteUndoIcon className="size-4 text-brand-500" aria-hidden />
              <div>
                <h3 className="text-sm font-semibold text-brand-emphasis">
                  {t("sections.billing")}
                </h3>
                <p className="text-muted-foreground-xs">
                  {t("sections.billingDescription")}
                </p>
              </div>
            </div>
            <BillingTable pricing={pricing} t={t} />
            <Collapsible>
              <CollapsibleTrigger className="flex items-center gap-1 text-xs font-medium text-brand-500">
                {t("billingInfoTitle")}
                <ChevronDownIcon className="size-3.5" />
              </CollapsibleTrigger>
              <CollapsibleContent panelAnimation="wizard-nested" className="mt-2">
                <BillingNotices values={values} t={t} />
              </CollapsibleContent>
            </Collapsible>
          </section>
        ) : null}

        <FinalConfirmation
          control={control}
          t={t}
          preemptible={values.allocationType === "PREEMPTIBLE"}
          termsError={errors.termsAccepted?.message}
        />
      </SectionCard>
    </div>
  );
}

function ConfigurationStatusPanel({
  review,
  onEditStep,
  t,
}: {
  review: ReturnType<typeof buildGpuReviewResult>;
  onEditStep: (step: WizardStepId) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  const statusLabel = {
    VALID: t("status.valid"),
    WARNING: t("status.warning"),
    INCOMPLETE: t("status.incomplete"),
    INVALID: t("status.invalid"),
    UNKNOWN: t("status.unknown"),
  }[review.status];

  const StatusIcon =
    review.status === "VALID"
      ? CheckCircleIcon
      : review.status === "INVALID" || review.status === "INCOMPLETE"
        ? AlertIcon
        : InfoCircleIcon;

  const blocking = review.issues.filter((i) => i.severity === "ERROR");
  const warnings = review.issues.filter((i) => i.severity === "WARNING");

  const statusBadgeClass = {
    VALID: "bg-brand-cyan-50 text-brand-cyan-700 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400",
    WARNING: "bg-brand-50 text-brand-800 dark:bg-brand-500/15 dark:text-brand-300",
    INCOMPLETE: "bg-brand-magenta-50 text-brand-magenta-700 dark:bg-brand-magenta-500/15 dark:text-brand-magenta-400",
    INVALID: "bg-brand-magenta-50 text-brand-magenta-700 dark:bg-brand-magenta-500/15 dark:text-brand-magenta-400",
    UNKNOWN: "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300",
  }[review.status];

  return (
    <section className="mb-4 rounded-md border border-gray-200 px-3 py-2.5 dark:border-gray-700">
      <div className="flex items-start gap-3">
        <StatusIcon
          className={cn(
            "size-5 shrink-0",
            review.status === "VALID" && "text-brand-cyan-600",
            (review.status === "INVALID" || review.status === "INCOMPLETE") && "text-brand-magenta-500",
            review.status === "WARNING" && "text-brand-500",
            review.status === "UNKNOWN" && "text-gray-500",
          )}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90">
              {t("validationTitle")}
            </h3>
            <span
              className={cn(
                "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                statusBadgeClass,
              )}
            >
              {statusLabel}
            </span>
          </div>
          <p className="mt-0.5 text-muted-foreground-xs">
            {blocking.length > 0 || warnings.length > 0
              ? t("statusCounts", { errors: blocking.length, warnings: warnings.length })
              : t("validationDescription")}
          </p>
        </div>
      </div>
      {(blocking.length > 0 || warnings.length > 0) && (
        <ul className="mt-3 space-y-2">
          {[...blocking, ...warnings].map((issue) => (
            <IssueRow key={issue.id} issue={issue} onEditStep={onEditStep} t={t} />
          ))}
        </ul>
      )}
    </section>
  );
}

function IssueRow({
  issue,
  onEditStep,
  t,
}: {
  issue: ReviewIssue;
  onEditStep: (step: WizardStepId) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  const nav = useGpuWizardNav();
  const isError = issue.severity === "ERROR";
  return (
    <li
      className={cn(
        "flex flex-wrap items-start justify-between gap-2 rounded-md px-3 py-1.5 text-sm",
        isError
          ? "bg-brand-magenta-50 dark:bg-brand-magenta-500/10"
          : "bg-brand-50/80 dark:bg-brand-500/10",
      )}
    >
      <div className="min-w-0">
        <p className="font-medium text-gray-900 dark:text-white/90">
          {issue.title ?? issue.message}
        </p>
        {issue.title && issue.message !== issue.title ? (
          <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">{issue.message}</p>
        ) : null}
      </div>
      <Button
        type="button"
        variant="link"
        size="sm"
        className="h-auto shrink-0 p-0"
        onClick={() => {
          if (issue.id === "connection-blocked" || issue.id === "private-connection") {
            nav?.requestSshSecurityFix(
              issue.id === "private-connection" ? { preserveSecurityGroup: true } : undefined,
            );
            return;
          }
          onEditStep(issue.stepId);
        }}
      >
        {issue.id === "boot-delete" ? t("reviewRetention") : t("fix")}
      </Button>
    </li>
  );
}

function QuickOverview({
  values,
  offering,
  profile,
  envEntry,
  envVersion,
  bootType,
  vpc,
  accessMode,
  sshStatus,
  t,
  tCompact,
}: {
  values: GpuInstanceFormSchema;
  offering: ReturnType<typeof getOffering>;
  profile: { name: string; vcpu: number; ramGb: number } | undefined;
  envEntry: ReturnType<typeof getResolvedEnvironmentDisplay>["entry"];
  envVersion: ReturnType<typeof getResolvedEnvironmentDisplay>["version"];
  bootType: string | undefined;
  vpc: ReturnType<typeof getVpcById>;
  accessMode: ReturnType<typeof deriveNetworkAccessMode>;
  sshStatus: string;
  t: ReturnType<typeof useTranslations>;
  tCompact: ReturnType<typeof useTranslations>;
}) {
  return (
    <section className="space-y-2">
      <div>
        <h3 className="text-sm font-semibold text-brand-emphasis">
          {t("overviewTitle")}
        </h3>
        <p className="sr-only">{t("overviewDescription")}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        <OverviewMiniCard
          icon={<ServerStackIcon className="size-4" />}
          title={values.displayName?.trim() || values.instanceName || "—"}
          subtitle={getRegionLabel(values.regionId)}
        />
        <OverviewMiniCard
          icon={<ComputeCpuIcon className="size-4" />}
          title={offering ? `${offering.name} · ${values.gpuQuantity} GPU` : "—"}
          subtitle={profile ? `${profile.vcpu} vCPU · ${profile.ramGb} GB RAM` : "—"}
        />
        <OverviewMiniCard
          icon={<CloudShellIcon className="size-4" />}
          title={envEntry?.displayName ?? "—"}
          subtitle={
            envEntry
              ? `${envEntry.osName}${envVersion?.cudaVersion ? ` · CUDA ${envVersion.cudaVersion}` : ""}`
              : "—"
          }
        />
        <OverviewMiniCard
          icon={<DatabaseIcon className="size-4" />}
          title={`${values.bootDiskSizeGb} GB · ${bootType ?? "—"}`}
          subtitle={
            values.additionalVolumes.length
              ? `${values.additionalVolumes.length} additional volume(s)`
              : t("noExtraVolumes")
          }
        />
        <OverviewMiniCard
          icon={<ShieldCheckIcon className="size-4" />}
          title={vpc?.displayName ?? "—"}
          subtitle={`${accessMode === "PUBLIC_SSH" ? tCompact("networkPublic") : tCompact("networkPrivate")} · ${sshStatus}`}
        />
        <OverviewMiniCard
          icon={<GlobeIcon className="size-4" />}
          title={
            values.endpointEnabled
              ? values.endpointHostname || "—"
              : t("endpointSkipped")
          }
          subtitle={
            values.endpointEnabled
              ? `${values.endpointTlsMode || "MANAGED"} · ${t("fields.urlPending")}`
              : undefined
          }
        />
      </div>
    </section>
  );
}

function OverviewMiniCard({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-md border border-gray-200 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-white/3">
      <div className="flex items-start gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-gray-50 text-brand-500 dark:bg-white/5">
          {icon}
        </span>
        <OverviewText title={title} subtitle={subtitle} />
      </div>
    </div>
  );
}

function OverviewText({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold text-gray-900 dark:text-white/90">{title}</p>
      {subtitle ? (
        <p className="mt-0.5 truncate text-muted-foreground-xs">{subtitle}</p>
      ) : null}
    </div>
  );
}

function sshStatusTone(
  connectionMethod: ReturnType<typeof getConnectionMethod>,
): string | undefined {
  if (connectionMethod === "SSH_NOT_PERMITTED") {
    return "text-brand-magenta-600 dark:text-brand-magenta-400";
  }
  if (connectionMethod === "PRIVATE_SSH") {
    return "text-brand-emphasis-muted";
  }
  if (connectionMethod === "PUBLIC_SSH") {
    return "text-brand-cyan-600 dark:text-brand-cyan-400";
  }
  return undefined;
}

function ReviewField({
  label,
  value,
  className,
  valueClassName,
}: {
  label: string;
  value: ReactNode;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-muted-foreground-xs">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 text-sm font-semibold text-gray-900 break-words dark:text-white/90",
          valueClassName,
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function ReviewFieldGrid({ children }: { children: ReactNode }) {
  return <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{children}</dl>;
}

function ReviewAccordionItem({
  icon: Icon,
  title,
  digest,
  step,
  onEdit,
  editLabel,
  viewDetailsLabel,
  summary,
  details,
}: {
  icon: typeof ServerStackIcon;
  title: string;
  digest: string;
  step: WizardStepId;
  onEdit: (step: WizardStepId) => void;
  editLabel: string;
  viewDetailsLabel: string;
  summary: ReactNode;
  details?: ReactNode;
}) {
  return (
    <Collapsible defaultOpen={false}>
      <div className="flex items-center gap-1 bg-white px-2 py-1 dark:bg-transparent sm:px-3 sm:py-1.5">
        <CollapsibleTrigger className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1.5 text-start transition-colors hover:bg-gray-50 dark:hover:bg-white/5 motion-reduce:transition-none">
          <Icon className="size-4 shrink-0 text-brand-500" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-brand-emphasis">{title}</p>
            <p className="truncate text-muted-foreground-xs">{digest}</p>
          </div>
          <ChevronDownIcon
            className="size-4 shrink-0 text-gray-400 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none"
            aria-hidden
          />
        </CollapsibleTrigger>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-8 shrink-0 gap-1 px-2 text-brand-500"
          onClick={() => onEdit(step)}
        >
          <PencilIcon className="size-3.5" aria-hidden />
          <span className="hidden sm:inline">{editLabel}</span>
        </Button>
      </div>
      <CollapsibleContent panelAnimation="wizard-nested" className="border-t border-gray-100 px-3 pb-3 pt-2 dark:border-gray-800">
        {summary}
        {details ? (
          <Collapsible className="mt-3 border-t border-gray-100 pt-2 dark:border-gray-800">
            <CollapsibleTrigger className="flex items-center gap-1 text-xs font-medium text-brand-emphasis">
              {viewDetailsLabel}
              <ChevronDownIcon className="size-3.5 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
            </CollapsibleTrigger>
            <CollapsibleContent panelAnimation="wizard-nested" className="mt-2 space-y-2">{details}</CollapsibleContent>
          </Collapsible>
        ) : null}
      </CollapsibleContent>
    </Collapsible>
  );
}

function BillingTable({
  pricing,
  t,
}: {
  pricing: ReturnType<typeof buildGpuPricingEstimate>;
  t: ReturnType<typeof useTranslations>;
}) {
  const displayCurrency = useClientBillingCurrency();
  const money = (v: number | null | undefined) =>
    v != null ? formatDemoZeroUsd(displayCurrency) : t("priceUnknown");

  return (
    <div className="w-full min-w-0">
      <table className="w-full table-fixed border-collapse text-sm">
        <colgroup>
          <col className="w-[24%]" />
          <col className="w-[36%]" />
          <col className="w-[20%]" />
          <col className="w-[20%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-700">
            <th className="pb-2 pe-2 text-start font-medium">{t("billing.resource")}</th>
            <th className="pb-2 pe-2 text-start font-medium">{t("billing.configuration")}</th>
            <th className="pb-2 pe-2 text-end font-medium">{t("billing.rate")}</th>
            <th className="pb-2 text-end font-medium">{t("billing.monthly")}</th>
          </tr>
        </thead>
        <tbody>
          {pricing.lineItems.map((row) => (
            <tr key={row.id} className="border-b border-gray-100 dark:border-gray-800">
              <td className="py-2 pe-2 align-top">{row.label}</td>
              <td className="py-2 pe-2 align-top break-words text-gray-600 dark:text-gray-300">
                {row.configuration}
              </td>
              <td className="py-2 pe-2 text-end align-top tabular-nums whitespace-nowrap">
                {row.known ? money(row.estimatedHourly) : t("priceUnknown")}
              </td>
              <td className="py-2 text-end align-top tabular-nums whitespace-nowrap">
                {row.known ? money(row.estimatedMonthly) : t("priceUnknown")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 space-y-1 border-t border-gray-100 pt-3 dark:border-gray-800">
        <p className="flex items-center justify-between gap-3 text-sm">
          <span className="text-gray-600 dark:text-gray-300">{t("billing.hourlySubtotal")}</span>
          <span className="font-semibold tabular-nums text-brand-emphasis">
            {money(pricing.estimatedHourlyTotal)}
            {!pricing.complete ? (
              <span className="ms-1 text-xs font-normal text-brand-emphasis-muted">
                ({t("billing.partial")})
              </span>
            ) : null}
          </span>
        </p>
        <p className="flex items-center justify-between gap-3 text-sm font-semibold">
          <span>{t("billing.monthlyTotal")}</span>
          <span className="tabular-nums text-brand-emphasis">
            {money(pricing.estimatedMonthlyTotal)}
          </span>
        </p>
      </div>
      {pricing.assumptions[0] ? (
        <p className="mt-2 text-muted-foreground-xs">{pricing.assumptions[0]}</p>
      ) : null}
    </div>
  );
}

function BillingNotices({
  values,
  t,
}: {
  values: GpuInstanceFormSchema;
  t: ReturnType<typeof useTranslations>;
}) {
  const notices: string[] = [t("notices.compute"), t("notices.storage"), t("notices.capacity")];
  if (values.publicIpEnabled) {
    notices.push(t("notices.network"));
  }
  if (values.allocationType === "PREEMPTIBLE") {
    notices.push(t("notices.preemptible"));
  }
  return (
    <ul className="list-disc space-y-1 ps-4 text-muted-foreground-xs">
      {notices.map((n) => (
        <li key={n}>{n}</li>
      ))}
    </ul>
  );
}

function FinalConfirmation({
  control,
  t,
  preemptible,
  termsError,
}: {
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  t: ReturnType<typeof useTranslations>;
  preemptible: boolean;
  termsError?: string;
}) {
  return (
    <section className="mt-6 rounded-md border border-gray-200 px-3 py-3 dark:border-gray-700">
      <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90">
        {t("confirmationTitle")}
      </h3>
      <p className="text-muted-foreground-xs">{t("confirmationDescription")}</p>
      <Controller
        control={control}
        name="termsAccepted"
        render={({ field }) => (
          <label className="mt-3 flex cursor-pointer items-start gap-3">
            <Checkbox
              checked={field.value}
              onCheckedChange={(v) => field.onChange(Boolean(v))}
            />
            <span className="text-sm text-gray-600 dark:text-gray-300">{t("terms")}</span>
          </label>
        )}
      />
      {termsError ? (
        <p className="mt-2 text-sm text-brand-magenta-500" role="alert">
          {termsError}
        </p>
      ) : null}
      {preemptible ? (
        <p className="mt-2 text-xs text-brand-emphasis-muted">{t("preemptibleNotice")}</p>
      ) : null}
      <p className="mt-3 text-muted-foreground-xs">{t("afterLaunchNote")}</p>
    </section>
  );
}