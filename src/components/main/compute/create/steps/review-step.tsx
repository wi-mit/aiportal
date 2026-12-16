"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import KeyValueRow from "@/components/common/key-value-row";
import { PencilIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../../catalog/compute-shapes";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { getNfsFileShareById, getNfsFileShareLabel } from "../../lib/nfs-file-share-catalog";
import { DEFAULT_SECURITY_GROUPS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { getSecurityGroupsForNetwork } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { MOCK_ORGANIZATION } from "../../catalog/resources";
import { getCompartmentLabel } from "../../lib/compartments";
import { placementEarlyAccessLabelKeys } from "../../lib/placement-early-access";
import type { ComputeInstanceFormValues, ComputeWizardStepId } from "../../lib/schema";
import ComputeWizardStepIntro from "../compute-wizard-step-intro";
import { COMPUTE_WIZARD_FIELD_IDS } from "../compute-wizard-scroll";
import ReviewCopyableOcid from "./review-copyable-ocid";

export type ComputeReviewEditHandler = (stepId: ComputeWizardStepId) => void;

export default function ComputeReviewStep({ onEdit }: { onEdit: ComputeReviewEditHandler }) {
  const t = useTranslations("compute.wizard.review");
  const tWizard = useTranslations("compute.wizard");
  const tCap = useTranslations("compute.capacityType");
  const {
    control,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();
  const values = useWatch({ control }) as ComputeInstanceFormValues;
  const tBasic = useTranslations("compute.wizard.basic");
  const tNet = useTranslations("compute.wizard.networking");
  const tStep = useTranslations("compute.wizard.storage");
  const shape = getComputeShape(values.shapeId);
  const { getVcn } = useNetworkStore();
  const vpc = getVcn(values.vpcId);

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <ComputeWizardStepIntro title={t("title")} subtitle={t("subtitle")} />

      <ReviewSection
        title={t("sections.basic")}
        editLabel={t("edit")}
        onEdit={() => onEdit("basic")}
      >
        <KeyValueRow label={t("instanceName")} value={values.instanceName || "—"} />
        <KeyValueRow label={t("compartment")} value={getCompartmentLabel(values.compartmentId)} />
        <KeyValueRow label={t("capacityType")} value={tCap(values.capacityType)} />
        <KeyValueRow
          label={t("placementPreferences")}
          value={
            placementEarlyAccessLabelKeys(values).length > 0
              ? placementEarlyAccessLabelKeys(values)
                  .map((key) => tBasic(key))
                  .join(", ")
              : tBasic("placementPreferencesStatusDisabled")
          }
        />
        <KeyValueRow label={t("faultDomain")} value={tBasic("faultDomainManagedValue")} />
      </ReviewSection>

      <ReviewSection
        title={t("sections.shape")}
        editLabel={t("edit")}
        onEdit={() => onEdit("shape")}
      >
        <KeyValueRow label={t("shape")} value={shape?.displayName ?? values.shapeId} />
        {shape ? (
          <>
            <KeyValueRow label={t("gpu")} value={formatGpuConfig(shape)} />
            <KeyValueRow label={t("cpuMemory")} value={formatCpuMemory(shape)} />
          </>
        ) : null}
      </ReviewSection>

      <ReviewSection
        title={t("sections.platform")}
        editLabel={t("edit")}
        onEdit={() => onEdit("shape")}
      >
        <KeyValueRow label={t("image")} value={tWizard("platformImage")} />
        <KeyValueRow label={t("security")} value={tWizard("confidentialComputing")} />
      </ReviewSection>

      <ReviewSection
        title={t("sections.networking")}
        editLabel={t("edit")}
        onEdit={() => onEdit("networking")}
      >
        {values.vnicName?.trim() ? (
          <KeyValueRow label={tNet("vnicNameLabel")} value={values.vnicName.trim()} />
        ) : null}
        <KeyValueRow
          label={
            values.primaryNetworkMode === "subnet_ocid"
              ? tNet("subnetOcidLabel")
              : t("vcn")
          }
          value={
            values.primaryNetworkMode === "subnet_ocid" ? (
              values.subnetOcid?.trim() ? (
                <ReviewCopyableOcid value={values.subnetOcid.trim()} />
              ) : (
                "—"
              )
            ) : (
              (vpc?.displayName ?? vpc?.name ?? values.vpcId ?? "—")
            )
          }
        />
        {values.primaryNetworkMode === "subnet_ocid" ? null : (
          <KeyValueRow label={t("subnet")} value={values.subnetId || "—"} />
        )}
        <KeyValueRow
          label={t("privateIpv4")}
          value={
            values.privateIpv4Mode === "manual"
              ? values.privateIpv4Manual?.trim() || "—"
              : values.privateIpv4Mode === "ocid" ? (
                  values.privateIpv4Ocid?.trim() ? (
                    <ReviewCopyableOcid value={values.privateIpv4Ocid.trim()} />
                  ) : (
                    "—"
                  )
                ) : (
                  tNet("privateIpv4Auto")
                )
          }
        />
        <KeyValueRow
          label={t("publicIpv4")}
          value={values.assignPublicIpv4 ? t("publicIpv4Assigned") : t("publicIpv4None")}
        />
        <KeyValueRow
          label={t("nsgs")}
          value={
            values.useNsg && values.nsgIds.length > 0
              ? values.nsgIds
                  .map(
                    (id) =>
                      getSecurityGroupsForNetwork(
                        MOCK_ORGANIZATION.id,
                        values.vpcId,
                        DEFAULT_SECURITY_GROUPS,
                      ).find((g) => g.id === id)?.name ?? id,
                  )
                  .join(", ")
              : "—"
          }
        />
        <KeyValueRow
          label={t("privateDns")}
          value={values.privateDnsEnabled ? t("enabled") : t("disabled")}
        />
        {values.fqdn?.trim() ? (
          <KeyValueRow label={tNet("fqdnLabel")} value={values.fqdn.trim()} />
        ) : null}
        <KeyValueRow
          label={t("sshKey")}
          value={
            values.sshKeyMode === "none"
              ? tNet("sshModeNone")
              : values.sshKeyMode === "generate"
                ? tNet("sshModeGenerate")
                : values.sshKeyMode === "upload"
                  ? tNet("sshModeUpload")
                  : tNet("sshModePaste")
          }
        />
      </ReviewSection>

      <ReviewSection
        title={t("sections.storage")}
        editLabel={t("edit")}
        onEdit={() => onEdit("storage")}
      >
        <KeyValueRow label={t("bootVolume")} value={`${values.bootVolumeSizeGb} GB`} />
        <KeyValueRow
          label={tStep("fileShareTitle")}
          value={
            values.nfsMounts.length === 0
              ? tStep("noFileSharesAttached")
              : String(values.nfsMounts.length)
          }
        />
        {values.nfsMounts.map((m) => {
          const share = getNfsFileShareById(m.fileShareId);
          const detail = share
            ? `${getNfsFileShareLabel(m.fileShareId)} → ${m.guestMountPoint}`
            : `${m.fileShareId} → ${m.guestMountPoint}`;
          return <KeyValueRow key={m.guestMountPoint} label={tStep("colMountPoint")} value={detail} />;
        })}
      </ReviewSection>

      <FinalConfirmation
        control={control}
        preemptible={values.capacityType === "PREEMPTIBLE"}
        termsError={errors.termsAccepted?.message}
        t={t}
      />
    </div>
  );
}

function FinalConfirmation({
  control,
  preemptible,
  termsError,
  t,
}: {
  control: ReturnType<typeof useFormContext<ComputeInstanceFormValues>>["control"];
  preemptible: boolean;
  termsError?: string;
  t: ReturnType<typeof useTranslations<"compute.wizard.review">>;
}) {
  return (
    <section
      id={COMPUTE_WIZARD_FIELD_IDS.termsAccepted}
      className="rounded-lg border border-gray-200 px-3 py-3 dark:border-gray-800"
      data-invalid={Boolean(termsError)}
    >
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

function ReviewSection({
  title,
  children,
  editLabel,
  onEdit,
}: {
  title: string;
  children: React.ReactNode;
  editLabel: string;
  onEdit: () => void;
}) {
  return (
    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground-sm">
          {title}
        </p>
        <Button type="button" variant="ghost" size="sm" className="h-8 gap-1 px-2" onClick={onEdit}>
          <PencilIcon className="size-3.5" aria-hidden />
          {editLabel}
        </Button>
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}