"use client";

import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { idsToSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/network/mock/seed";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { getSubnetsForVpc } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { getSubnetById } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { AlertIcon, GlobeIcon, LockIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useEffect, useMemo } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { listComputeCompartments, getCompartmentLabel } from "../../../lib/compartments";
import {
  COMPUTE_NETWORK_REGION_ID,
  DEMO_COMPUTE_PRIVATE_IPV4,
  DEMO_COMPUTE_PRIVATE_IPV4_OCID,
  DEMO_COMPUTE_SUBNET_OCID,
  isSubnetPublicForCompute,
  suggestTimestampedNetworkName,
} from "../../../lib/network-step-utils";
import type { ComputeInstanceFormValues, PrimaryNetworkMode } from "../../../lib/schema";
import ComputeWizardStepIntro from "../../compute-wizard-step-intro";
import NetworkingAdvancedOptions from "./networking-advanced-options";
import SshKeysSection from "./ssh-keys-section";
import { COMPUTE_WIZARD_FIELD_IDS } from "../../compute-wizard-scroll";

function compartmentLabel(id: string) {
  const row = listComputeCompartments().find((c) => c.id === id);
  if (!row) {
    return getCompartmentLabel(id);
  }
  return row.parentHint ? `${row.label} (${row.parentHint})` : row.label;
}

export default function ComputeNetworkingStep() {
  const t = useTranslations("compute.wizard.networking");
  const {
    register,
    control,
    setValue,
    getValues,
    clearErrors,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();
  const { vcns, listSubnetsForVcn } = useNetworkStore();
  const regionId = COMPUTE_NETWORK_REGION_ID;

  const primaryNetworkMode = useWatch({ control, name: "primaryNetworkMode" });
  const subnetMode = useWatch({ control, name: "subnetMode" });
  const vpcId = useWatch({ control, name: "vpcId" });
  const subnetId = useWatch({ control, name: "subnetId" });
  const vcnCompartmentId = useWatch({ control, name: "vcnCompartmentId" });
  const instanceName = useWatch({ control, name: "instanceName" });
  const vnicName = useWatch({ control, name: "vnicName" });
  const subnetOcid = useWatch({ control, name: "subnetOcid" });
  const privateIpv4Mode = useWatch({ control, name: "privateIpv4Mode" });
  const privateIpv4Manual = useWatch({ control, name: "privateIpv4Manual" });
  const privateIpv4Ocid = useWatch({ control, name: "privateIpv4Ocid" });
  const assignPublicIpv4 = useWatch({ control, name: "assignPublicIpv4" });

  const compartmentItems = useMemo(
    () =>
      idsToSelectItems(
        listComputeCompartments().map((c) => ({
          id: c.id,
          label: compartmentLabel(c.id),
        })),
      ),
    [],
  );

  const vpcItems = useMemo(
    () =>
      idsToSelectItems(
        vcns
          .filter(
            (v) =>
              v.organizationId === MOCK_ORGANIZATION.id &&
              v.regionIds.includes(regionId) &&
              v.status === "ACTIVE" &&
              v.lifecycleStatus === "AVAILABLE" &&
              (!vcnCompartmentId || v.compartmentId === vcnCompartmentId),
          )
          .map((v) => ({ id: v.id, label: v.displayName ?? v.name })),
      ),
    [vcnCompartmentId, regionId, vcns],
  );

  const subnetItems = useMemo(() => {
    if (!vpcId) {
      return [];
    }
    return idsToSelectItems(
      getSubnetsForVpc(vpcId, regionId).map((s) => ({
        id: s.id,
        label: s.displayName ?? s.name,
      })),
    );
  }, [regionId, vpcId]);

  const effectiveVpcId =
    primaryNetworkMode === "subnet_ocid"
      ? undefined
      : primaryNetworkMode === "create_vcn"
        ? vpcId || undefined
        : vpcId || undefined;

  const selectedSubnet =
    subnetMode === "create_public_subnet" && primaryNetworkMode === "create_vcn"
      ? { isPublic: true, name: "public", displayName: "public" }
      : getSubnetById(subnetId) ??
        listSubnetsForVcn(vpcId, regionId).find((s) => s.id === subnetId);

  const publicIpBlocked =
    assignPublicIpv4 && primaryNetworkMode !== "subnet_ocid" && !isSubnetPublicForCompute(selectedSubnet);

  const ensureSubnetOcidDemo = () => {
    if (!getValues("subnetOcid")?.trim()) {
      setValue("subnetOcid", DEMO_COMPUTE_SUBNET_OCID, { shouldDirty: true });
      clearErrors("subnetOcid");
    }
  };

  useEffect(() => {
    if (primaryNetworkMode === "subnet_ocid") {
      if (!subnetOcid?.trim()) {
        setValue("subnetOcid", DEMO_COMPUTE_SUBNET_OCID, { shouldDirty: false });
        clearErrors("subnetOcid");
      }
    }
  }, [clearErrors, primaryNetworkMode, setValue, subnetOcid]);

  useEffect(() => {
    const name = instanceName?.trim();
    if (!name || vnicName?.trim()) {
      return;
    }
    const base = name.replace(/^gpu-compute-/, "");
    setValue("vnicName", `${base}-vnic`.slice(0, 64), { shouldDirty: false });
  }, [instanceName, setValue, vnicName]);

  useEffect(() => {
    if (privateIpv4Mode === "manual" && !privateIpv4Manual?.trim()) {
      setValue("privateIpv4Manual", DEMO_COMPUTE_PRIVATE_IPV4, { shouldDirty: false });
      clearErrors("privateIpv4Manual");
    }
    if (privateIpv4Mode === "ocid" && !privateIpv4Ocid?.trim()) {
      setValue("privateIpv4Ocid", DEMO_COMPUTE_PRIVATE_IPV4_OCID, { shouldDirty: false });
      clearErrors("privateIpv4Ocid");
    }
  }, [
    clearErrors,
    privateIpv4Manual,
    privateIpv4Mode,
    privateIpv4Ocid,
    setValue,
  ]);

  const setPrimaryNetworkMode = (mode: PrimaryNetworkMode) => {
    setValue("primaryNetworkMode", mode, { shouldDirty: true });
    if (mode === "create_vcn") {
      setValue("newVcnName", suggestTimestampedNetworkName("vcn"), { shouldDirty: true });
      setValue("newSubnetName", suggestTimestampedNetworkName("subnet"), { shouldDirty: true });
      setValue("subnetMode", "create_public_subnet", { shouldDirty: true });
    }
    if (mode === "subnet_ocid") {
      ensureSubnetOcidDemo();
    }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <ComputeWizardStepIntro title={t("title")} subtitle={t("subtitle")} />
      <div className="space-y-6">
        <section className="space-y-3">
          <SectionIntro title={t("primaryVnicTitle")} description={t("primaryVnicDescription")} />
          <Field>
            <FieldLabel htmlFor="vnicName">{t("vnicNameLabel")}</FieldLabel>
            <Input id="vnicName" placeholder={t("vnicNamePlaceholder")} {...register("vnicName")} />
          </Field>
        </section>

        <section className="space-y-3">
          <SectionIntro title={t("primaryNetworkTitle")} />
          <Controller
            control={control}
            name="primaryNetworkMode"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={(v) => {
                  if (v === "existing_vcn" || v === "create_vcn" || v === "subnet_ocid") {
                    setPrimaryNetworkMode(v);
                  }
                }}
                className="space-y-2"
              >
                {(
                  [
                    ["existing_vcn", "networkModeExisting"],
                    ["create_vcn", "networkModeCreate"],
                    ["subnet_ocid", "networkModeOcid"],
                  ] as const
                ).map(([value, labelKey]) => {
                  const id = `network-mode-${value}`;
                  return (
                    <div key={value} className="flex items-center gap-2.5">
                      <RadioGroupItem value={value} id={id} />
                      <label htmlFor={id} className="cursor-pointer text-sm font-medium">
                        {t(labelKey)}
                      </label>
                    </div>
                  );
                })}
              </RadioGroup>
            )}
          />

          {primaryNetworkMode === "existing_vcn" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>{t("vcnCompartmentLabel")}</FieldLabel>
                <Controller
                  control={control}
                  name="vcnCompartmentId"
                  render={({ field }) => (
                    <Select
                      items={compartmentItems}
                      value={field.value ?? ""}
                      onValueChange={(v) => v && field.onChange(v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {compartmentItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field
                id={COMPUTE_WIZARD_FIELD_IDS.vpcId}
                data-invalid={Boolean(errors.vpcId)}
              >
                <FieldLabel>{t("vpcLabel")}</FieldLabel>
                <Controller
                  control={control}
                  name="vpcId"
                  render={({ field }) => (
                    <Select
                      items={vpcItems}
                      value={field.value}
                      onValueChange={(v) => {
                        if (v) {
                          field.onChange(v);
                          setValue("subnetId", "", { shouldDirty: true });
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("vpcPlaceholder")} />
                      </SelectTrigger>
                      <SelectContent>
                        {vpcItems.map((v) => (
                          <SelectItem key={v.value} value={v.value}>
                            {v.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.vpcId]} />
              </Field>
            </div>
          ) : null}

          {primaryNetworkMode === "create_vcn" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id={COMPUTE_WIZARD_FIELD_IDS.newVcnName}
                data-invalid={Boolean(errors.newVcnName)}
              >
                <FieldLabel>{t("newVcnNameLabel")}</FieldLabel>
                <Input aria-invalid={Boolean(errors.newVcnName)} {...register("newVcnName")} />
                <FieldError errors={[errors.newVcnName]} />
              </Field>
              <Field>
                <FieldLabel>{t("createInCompartmentLabel")}</FieldLabel>
                <Controller
                  control={control}
                  name="newVcnCompartmentId"
                  render={({ field }) => (
                    <Select
                      items={compartmentItems}
                      value={field.value ?? ""}
                      onValueChange={(v) => v && field.onChange(v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {compartmentItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>
          ) : null}

          {primaryNetworkMode === "subnet_ocid" ? (
            <Field
              id={COMPUTE_WIZARD_FIELD_IDS.subnetOcid}
              data-invalid={Boolean(errors.subnetOcid)}
            >
              <FieldLabel>{t("subnetOcidLabel")}</FieldLabel>
              <Input
                aria-invalid={Boolean(errors.subnetOcid)}
                placeholder={t("subnetOcidPlaceholder")}
                {...register("subnetOcid")}
              />
              <FieldError errors={[errors.subnetOcid]} />
            </Field>
          ) : null}
        </section>

        {primaryNetworkMode !== "subnet_ocid" ? (
          <section className="space-y-3">
            <SectionIntro title={t("subnetSectionTitle")} />
            {primaryNetworkMode === "create_vcn" ? (
              <Controller
                control={control}
                name="subnetMode"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <RadioGroupItem value="create_public_subnet" id="subnet-create-public" />
                      <label htmlFor="subnet-create-public" className="cursor-pointer text-sm font-medium">
                        {t("subnetModeCreatePublic")}
                      </label>
                    </div>
                  </RadioGroup>
                )}
              />
            ) : (
              <Controller
                control={control}
                name="subnetMode"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <RadioGroupItem value="existing_subnet" id="subnet-existing" />
                      <label htmlFor="subnet-existing" className="cursor-pointer text-sm font-medium">
                        {t("subnetModeExisting")}
                      </label>
                    </div>
                  </RadioGroup>
                )}
              />
            )}

            {subnetMode === "create_public_subnet" && primaryNetworkMode === "create_vcn" ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id={COMPUTE_WIZARD_FIELD_IDS.newSubnetName}
                    data-invalid={Boolean(errors.newSubnetName)}
                  >
                    <FieldLabel>{t("newSubnetNameLabel")}</FieldLabel>
                    <Input
                      aria-invalid={Boolean(errors.newSubnetName)}
                      {...register("newSubnetName")}
                    />
                    <FieldError errors={[errors.newSubnetName]} />
                  </Field>
                  <Field>
                    <FieldLabel>{t("createInCompartmentLabel")}</FieldLabel>
                    <Controller
                      control={control}
                      name="newSubnetCompartmentId"
                      render={({ field }) => (
                        <Select
                          items={compartmentItems}
                          value={field.value ?? ""}
                          onValueChange={(v) => v && field.onChange(v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {compartmentItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </Field>
                </div>
                <Field
                  id={COMPUTE_WIZARD_FIELD_IDS.newSubnetCidr}
                  data-invalid={Boolean(errors.newSubnetCidr)}
                >
                  <FieldLabel>{t("cidrBlockLabel")}</FieldLabel>
                  <Input
                    aria-invalid={Boolean(errors.newSubnetCidr)}
                    {...register("newSubnetCidr")}
                  />
                  <FieldError errors={[errors.newSubnetCidr]} />
                </Field>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>{t("subnetCompartmentLabel")}</FieldLabel>
                  <Controller
                    control={control}
                    name="subnetCompartmentId"
                    render={({ field }) => (
                      <Select
                        items={compartmentItems}
                        value={field.value ?? ""}
                        onValueChange={(v) => v && field.onChange(v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {compartmentItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Field
                  id={COMPUTE_WIZARD_FIELD_IDS.subnetId}
                  data-invalid={Boolean(errors.subnetId)}
                >
                  <FieldLabel>{t("subnetLabel")}</FieldLabel>
                  <Controller
                    control={control}
                    name="subnetId"
                    render={({ field }) => (
                      <Select
                        items={subnetItems}
                        value={field.value}
                        onValueChange={(v) => v && field.onChange(v)}
                        disabled={!vpcId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("subnetPlaceholder")} />
                        </SelectTrigger>
                        <SelectContent>
                          {subnetItems.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError errors={[errors.subnetId]} />
                </Field>
              </div>
            )}
          </section>
        ) : null}

        <section className="space-y-3">
          <SectionIntro
            title={t("privateIpv4SectionTitle")}
            description={t("privateIpv4SectionDescription")}
          />
          <Controller
            control={control}
            name="privateIpv4Mode"
            render={({ field }) => (
              <div className="space-y-2">
                {(
                  [
                    ["auto", "privateIpv4Auto", "privateIpv4AutoDesc", <LockIcon key="a" className="size-5" aria-hidden />],
                    ["manual", "privateIpv4Manual", "privateIpv4ManualDesc", <GlobeIcon key="m" className="size-5" aria-hidden />],
                    ["ocid", "privateIpv4OcidOption", "privateIpv4OcidDesc", <LockIcon key="o" className="size-5" aria-hidden />],
                  ] as const
                ).map(([value, titleKey, descKey, icon]) => (
                  <NetworkAccessMethodCard
                    key={value}
                    selected={field.value === value}
                    title={t(titleKey)}
                    description={t(descKey)}
                    icon={icon}
                    onSelect={() => {
                      field.onChange(value);
                      if (value === "manual" && !getValues("privateIpv4Manual")?.trim()) {
                        setValue("privateIpv4Manual", DEMO_COMPUTE_PRIVATE_IPV4, {
                          shouldDirty: true,
                        });
                        clearErrors("privateIpv4Manual");
                      }
                      if (value === "ocid" && !getValues("privateIpv4Ocid")?.trim()) {
                        setValue("privateIpv4Ocid", DEMO_COMPUTE_PRIVATE_IPV4_OCID, {
                          shouldDirty: true,
                        });
                        clearErrors("privateIpv4Ocid");
                      }
                    }}
                  />
                ))}
              </div>
            )}
          />
          {privateIpv4Mode === "manual" ? (
            <Field
              id={COMPUTE_WIZARD_FIELD_IDS.privateIpv4Manual}
              data-invalid={Boolean(errors.privateIpv4Manual)}
            >
              <FieldLabel>{t("privateIpv4Manual")}</FieldLabel>
              <Input
                aria-invalid={Boolean(errors.privateIpv4Manual)}
                placeholder={t("privateIpv4ManualPlaceholder")}
                {...register("privateIpv4Manual")}
              />
              <FieldError errors={[errors.privateIpv4Manual]} />
            </Field>
          ) : null}
          {privateIpv4Mode === "ocid" ? (
            <Field
              id={COMPUTE_WIZARD_FIELD_IDS.privateIpv4Ocid}
              data-invalid={Boolean(errors.privateIpv4Ocid)}
            >
              <FieldLabel>{t("privateIpv4OcidOption")}</FieldLabel>
              <Input
                aria-invalid={Boolean(errors.privateIpv4Ocid)}
                placeholder={t("privateIpv4OcidPlaceholder")}
                {...register("privateIpv4Ocid")}
              />
              <FieldError errors={[errors.privateIpv4Ocid]} />
            </Field>
          ) : null}
        </section>

        <section className="space-y-3">
          <SectionIntro
            title={t("publicIpv4SectionTitle")}
            description={t("publicIpv4SectionDescription")}
          />
          <div className="flex items-center justify-between gap-4">
            <FieldLabel htmlFor="assignPublicIpv4">{t("assignPublicIpv4")}</FieldLabel>
            <Controller
              control={control}
              name="assignPublicIpv4"
              render={({ field }) => (
                <Switch
                  id="assignPublicIpv4"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>
          {publicIpBlocked ? (
            <Alert variant="warning">
              <AlertIcon aria-hidden />
              <AlertDescription>{t("publicIpv4NotEligible")}</AlertDescription>
            </Alert>
          ) : null}
        </section>

        <NetworkingAdvancedOptions effectiveVpcId={effectiveVpcId} />
        <SshKeysSection />
      </div>
    </div>
  );
}

function SectionIntro({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-brand-emphasis">{title}</h3>
      {description ? (
        <p className="mt-1 text-xs text-muted-foreground-sm">{description}</p>
      ) : null}
    </div>
  );
}