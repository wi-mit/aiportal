"use client";

import SectionCard from "@/components/common/section-card";
import KeyValueRow from "@/components/common/key-value-row";
import NetworkAccessMethodCard from "../../shared/network-access-method-card";
import { Button } from "@/components/ui/button";
import { gpuCompactOutlineActionClass, gpuOutlineActionClass } from "../../shared/gpu-button-classes";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronDownIcon,
  GearTwoIcon,
  GlobeIcon,
  InfoCircleIcon,
  LockIcon,
  PlusIcon,
  ShieldCheckIcon,
} from "@/icons";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePrimarySectionCardProps } from "../gpu-wizard-presentation";
import WizardSubsectionHeading from "../wizard-subsection-heading";
import WizardPrerequisiteHint from "../wizard-prerequisite-hint";
import { useGpuWizardNav } from "../gpu-wizard-nav";
import type { GpuInstanceFormSchema } from "../../lib/schema";
import { useGpuInstancesStore } from "../../hooks/use-gpu-instances-store";
import { getRegionLabel } from "../../lib/compatibility";
import type { SecurityGroupOption } from "../../mock/types";
import {
  deriveNetworkAccessMode,
  getConnectionStatus,
  getDefaultVirtualNetwork,
  getReservedPublicIps,
  getSecurityGroupsForNetwork,
  getSubnetsForVpc,
  getVirtualNetworksForOrganization,
  isPublicIpAvailableForRegion,
  patchForNetworkAccessMode,
  resolvePublicIpMode,
  securityPresetToGroupId,
  suggestSshUsername,
  type NetworkAccessMode,
} from "../../lib/network-configuration";
import SshKeyDialog from "../dialogs/ssh-key-dialog";
import SecurityGroupDialog from "../dialogs/security-group-dialog";

const fieldLabel = "text-sm font-medium text-muted-foreground";
export default function NetworkAccessStep() {
  const t = useTranslations("gpuInstances.wizard.network");
  const nav = useGpuWizardNav();
  const primarySection = usePrimarySectionCardProps(t("title"), t("description"));

  const {
    control,
    register,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<GpuInstanceFormSchema>();

  const values = watch();
  const regionId = watch("regionId");
  const vpcId = watch("vpcId");
  const privateIpMode = watch("privateIpMode");
  const publicIpMode = resolvePublicIpMode(values);
  const imageId = watch("imageId");
  const environmentImageId = watch("environmentImageId");
  const environmentVersion = watch("environmentVersion");

  const { sshKeys, securityGroups } = useGpuInstancesStore();
  const [sshOpen, setSshOpen] = useState(false);
  const [sgOpen, setSgOpen] = useState(false);
  const [sshHelpOpen, setSshHelpOpen] = useState(false);
  const [subnetWarning, setSubnetWarning] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const securityGroupWhenHinted = useRef<string | undefined>(undefined);

  const vpcs = useMemo(
    () =>
      regionId
        ? getVirtualNetworksForOrganization(regionId, values.organizationId)
        : [],
    [regionId, values.organizationId],
  );
  const subnets = useMemo(
    () => (vpcId && regionId ? getSubnetsForVpc(vpcId, regionId) : []),
    [vpcId, regionId],
  );
  const eligibleGroups = useMemo(
    () =>
      vpcId
        ? getSecurityGroupsForNetwork(values.organizationId, vpcId, securityGroups)
        : [],
    [vpcId, values.organizationId, securityGroups],
  );
  const reservedIps = useMemo(
    () =>
      regionId ? getReservedPublicIps(regionId, values.organizationId) : [],
    [regionId, values.organizationId],
  );

  const selectedSg = securityGroups.find((g) => g.id === values.securityGroupId);
  const accessMode = deriveNetworkAccessMode(values);
  const publicIpAvailable = regionId ? isPublicIpAvailableForRegion(regionId) : true;
  const connectionStatus = getConnectionStatus(values, securityGroups);
  const networkReady = Boolean(regionId && vpcId);

  useEffect(() => {
    if (!regionId) {
      return;
    }
    const current = getValues();
    if (!current.vpcId) {
      const def = getDefaultVirtualNetwork(regionId, current.organizationId);
      if (def) {
        setValue("vpcId", def.id, { shouldDirty: false });
        const subs = getSubnetsForVpc(def.id, regionId);
        if (subs.length === 1) {
          setValue("subnetId", subs[0].id, { shouldDirty: false });
        }
      }
    }
  }, [regionId, getValues, setValue]);

  useEffect(() => {
    if (!imageId) {
      return;
    }
    setValue("sshUsername", suggestSshUsername(getValues()), { shouldDirty: false });
  }, [imageId, environmentImageId, environmentVersion, getValues, setValue]);

  useEffect(() => {
    if (values.instanceName && !values.customHostname?.trim()) {
      setValue("customHostname", values.instanceName.trim(), { shouldDirty: false });
    }
  }, [values.instanceName, values.customHostname, setValue]);

  useEffect(() => {
    const advancedFields = [
      errors.manualPrivateIp,
      errors.reservedPublicIpId,
      errors.securityGroupId,
      errors.customDnsPrimary,
      errors.customDnsSecondary,
    ];
    if (advancedFields.some(Boolean) || nav?.networkSecurityHint) {
      setAdvancedOpen(true);
    }
  }, [
    errors.customDnsPrimary,
    errors.customDnsSecondary,
    errors.manualPrivateIp,
    errors.reservedPublicIpId,
    errors.securityGroupId,
    nav?.networkSecurityHint,
  ]);

  useEffect(() => {
    if (!nav?.networkSecurityHint) {
      securityGroupWhenHinted.current = undefined;
      return;
    }
    if (securityGroupWhenHinted.current === undefined) {
      securityGroupWhenHinted.current = values.securityGroupId;
    } else if (values.securityGroupId === "ssh-restricted") {
      nav.clearNetworkSecurityHint();
      return;
    }
    const timer = window.setTimeout(() => {
      document.getElementById("network-ssh-security-callout")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
    }, 560);
    return () => window.clearTimeout(timer);
  }, [nav?.networkSecurityHint, nav?.clearNetworkSecurityHint, values.securityGroupId]);

  const applyAccessMode = (mode: NetworkAccessMode) => {
    const patch = patchForNetworkAccessMode(mode, eligibleGroups, getValues());
    Object.entries(patch).forEach(([key, value]) =>
      setValue(key as keyof GpuInstanceFormSchema, value as never, { shouldDirty: true }),
    );
    if (mode === "PRIVATE") {
      setValue("privateIpMode", "AUTO", { shouldDirty: true });
    }
  };

  const applySecurityPreset = (preset: GpuInstanceFormSchema["securityPreset"]) => {
    setValue("securityPreset", preset);
    const groupId = securityPresetToGroupId(preset);
    if (groupId && eligibleGroups.some((g) => g.id === groupId)) {
      setValue("securityGroupId", groupId);
    }
  };

  return (
    <div className="space-y-3">
      {!regionId ? (
        <RegionRequiredBlock nav={nav} t={t} />
      ) : null}

      <SectionCard
        title={primarySection.title}
        description={primarySection.description}
        className={primarySection.className}
        compact={primarySection.compact}
      >
        <div className="flex flex-col gap-6">
          <section className="space-y-3">
            <WizardSubsectionHeading
              title={t("sections.vpc")}
              description={t("sections.vpcDescription")}
            />
            {vpcs.length === 0 ? (
              <p className="text-muted-foreground-sm">{t("noNetworks")}</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label={t("vpc")} error={errors.vpcId?.message}>
                  <Controller
                    control={control}
                    name="vpcId"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(v) => {
                          if (!v) {
                            return;
                          }
                          const prevSubnet = getValues("subnetId");
                          field.onChange(v);
                          const nextSubnets = getSubnetsForVpc(v, regionId ?? "");
                          const keep = nextSubnets.some((s) => s.id === prevSubnet);
                          if (!keep) {
                            setValue("subnetId", "");
                            setSubnetWarning(t("subnetCleared"));
                          } else {
                            setSubnetWarning(null);
                          }
                          if (nextSubnets.length === 1 && !keep) {
                            setValue("subnetId", nextSubnets[0].id);
                            setSubnetWarning(null);
                          }
                        }}
                      >
                        <SelectTrigger className="h-11 rounded-md">
                          <SelectValue placeholder={t("vpcPlaceholder")} />
                        </SelectTrigger>
                        <SelectContent>
                          {vpcs.map((v) => (
                            <SelectItem key={v.id} value={v.id}>
                              <span className="block">
                                {v.displayName}
                                <span className="block text-muted-foreground-xs">
                                  {v.id} · {getRegionLabel(regionId)}
                                </span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </FormField>

                <FormField label={t("subnet")} error={errors.subnetId?.message}>
                  <Controller
                    control={control}
                    name="subnetId"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(id) => {
                          field.onChange(id);
                          setSubnetWarning(null);
                          setValue("manualPrivateIp", "");
                        }}
                        disabled={!vpcId}
                      >
                        <SelectTrigger className="h-11 rounded-md">
                          <SelectValue placeholder={t("subnetPlaceholder")} />
                        </SelectTrigger>
                        <SelectContent>
                          {subnets.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              <span className="block">
                                {s.displayName}
                                <span className="block text-muted-foreground-xs">
                                  {s.cidr}
                                  {s.availabilityZone ? ` · ${s.availabilityZone}` : ""}
                                </span>
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </FormField>
              </div>
            )}
            {subnetWarning ? (
              <Alert variant="warning" className="py-2">
                <AlertDescription>
                  {subnetWarning}
                </AlertDescription>
              </Alert>
            ) : null}
            {vpcId && subnets.length === 0 ? (
              <p className="text-muted-foreground-sm">{t("noSubnets")}</p>
            ) : null}
            <p className="text-muted-foreground-xs">{t("privateIpDefaultLine")}</p>
          </section>

          <section
            className={cn("space-y-3", !networkReady && "pointer-events-none opacity-60")}
          >
            <WizardSubsectionHeading
              title={t("sections.accessMethod")}
              description={t("sections.accessMethodDescription")}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <NetworkAccessMethodCard
                selected={accessMode === "PRIVATE"}
                title={t("accessPrivateTitle")}
                description={t("accessPrivateDescription")}
                icon={<LockIcon className="size-5" aria-hidden />}
                onSelect={() => applyAccessMode("PRIVATE")}
              />
              <NetworkAccessMethodCard
                selected={accessMode === "PUBLIC_SSH"}
                disabled={!publicIpAvailable}
                title={t("accessPublicTitle")}
                description={t("accessPublicDescription")}
                icon={<GlobeIcon className="size-5" aria-hidden />}
                onSelect={() => applyAccessMode("PUBLIC_SSH")}
              />
            </div>
            {!publicIpAvailable ? (
              <p className="text-muted-foreground-xs">{t("publicIpUnavailable")}</p>
            ) : null}

            {accessMode === "PUBLIC_SSH" ? (
              <MotionReveal className="space-y-2">
                <FormField
                  label={t("trustedSourceCidr")}
                  error={errors.trustedSourceCidr?.message}
                >
                  <Input
                    className="h-11 rounded-md"
                    placeholder={t("trustedSourceCidrPlaceholder")}
                    {...register("trustedSourceCidr")}
                  />
                  <p className="mt-1 text-muted-foreground-xs">
                    {t("trustedSourceCidrHint")}
                  </p>
                </FormField>
              </MotionReveal>
            ) : null}

            {selectedSg ? (
              <p className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                <ShieldCheckIcon className="size-4 text-brand-500" aria-hidden />
                {t("securityGroupSummary", { name: selectedSg.name })}
              </p>
            ) : networkReady ? (
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {t("securityGroupMissing")}
              </p>
            ) : null}
            {errors.publicIpEnabled ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.publicIpEnabled.message}
              </p>
            ) : null}
          </section>

          <section className="space-y-3">
            <WizardSubsectionHeading
              title={t("sections.ssh")}
              description={t("sections.sshDescription")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label={t("sshUsername")} error={errors.sshUsername?.message}>
                <Input className="h-11 rounded-md" {...register("sshUsername")} />
              </FormField>
              <FormField label={t("sshKey")} error={errors.sshKeyId?.message}>
                <div className="flex gap-2">
                  <Controller
                    control={control}
                    name="sshKeyId"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-11 flex-1 rounded-md">
                          <SelectValue placeholder={t("sshPlaceholder")} />
                        </SelectTrigger>
                        <SelectContent>
                          {sshKeys.map((k) => (
                            <SelectItem key={k.id} value={k.id}>
                              {k.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(gpuOutlineActionClass, "h-11 shrink-0 rounded-md")}
                    onClick={() => setSshOpen(true)}
                  >
                    <PlusIcon className="size-4" aria-hidden />
                    <span className="hidden sm:inline">{t("addKey")}</span>
                  </Button>
                </div>
              </FormField>
            </div>
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-xs text-brand-500"
              onClick={() => setSshHelpOpen(true)}
            >
              {t("sshHelpLink")}
            </Button>
          </section>

          {networkReady ? (
            <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
              <CollapsibleTrigger
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50/80 px-3 py-2.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/8",
                  (errors.securityGroupId ||
                    errors.manualPrivateIp ||
                    errors.reservedPublicIpId) &&
                    "border-brand-400 ring-1 ring-brand-400/30",
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <GearTwoIcon className="size-4 text-brand-500" aria-hidden />
                  {t("advancedTitle")}
                </span>
                <ChevronDownIcon className="size-4 text-gray-500 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
              </CollapsibleTrigger>
              <CollapsibleContent panelAnimation="wizard-nested" className="mt-2 space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
                <AdvancedPrivateIpSection
                  privateIpMode={privateIpMode}
                  control={control}
                  register={register}
                  setValue={setValue}
                  errors={errors}
                  t={t}
                />
                <AdvancedPublicIpSection
                  values={values}
                  control={control}
                  setValue={setValue}
                  publicIpMode={publicIpMode}
                  reservedIps={reservedIps}
                  errors={errors}
                  t={t}
                />
                <AdvancedSecuritySection
                  control={control}
                  eligibleGroups={eligibleGroups}
                  selectedSg={selectedSg}
                  securityPreset={values.securityPreset}
                  applySecurityPreset={applySecurityPreset}
                  setSgOpen={setSgOpen}
                  errors={errors}
                  showSshRestrictedHint={nav?.networkSecurityHint ?? false}
                  t={t}
                />
                <AdvancedHostnameSection register={register} values={values} control={control} t={t} />
              </CollapsibleContent>
            </Collapsible>
          ) : null}

          <ConnectionStatusPanel
            status={connectionStatus}
            onReviewSecurity={() => setAdvancedOpen(true)}
            t={t}
          />
        </div>
      </SectionCard>

      <SshKeyDialog
        open={sshOpen}
        onOpenChange={setSshOpen}
        onKeyAdded={(id) => setValue("sshKeyId", id, { shouldDirty: true })}
      />
      <SecurityGroupDialog open={sgOpen} onOpenChange={setSgOpen} />
      <Dialog open={sshHelpOpen} onOpenChange={setSshHelpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("sshHelpTitle")}</DialogTitle>
            <DialogDescription>{t("sshHelpBody")}</DialogDescription>
          </DialogHeader>
          <pre className="overflow-x-auto rounded-md bg-gray-100 p-3 text-xs dark:bg-gray-900">
            {t("sshHelpCommand")}
          </pre>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RegionRequiredBlock({
  nav,
  t,
}: {
  nav: ReturnType<typeof useGpuWizardNav>;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-2">
      <WizardPrerequisiteHint message={t("regionRequired")} />
      {nav ? (
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-brand-500"
          onClick={() => nav.goToStep("basic")}
        >
          {t("goToBasic")}
        </Button>
      ) : null}
    </div>
  );
}

function ConnectionStatusPanel({
  status,
  onReviewSecurity,
  t,
}: {
  status: ReturnType<typeof getConnectionStatus>;
  onReviewSecurity: () => void;
  t: ReturnType<typeof useTranslations>;
}) {
  const config = {
    PRIVATE_ACCESS: {
      icon: <LockIcon className="size-4 text-brand-500" aria-hidden />,
      title: t("connectionStatusPrivateTitle"),
      body: t("connectionStatusPrivateBody"),
    },
    PUBLIC_SSH_READY: {
      icon: <GlobeIcon className="size-4 text-brand-500" aria-hidden />,
      title: t("connectionStatusPublicTitle"),
      body: t("connectionStatusPublicBody"),
    },
    SSH_NEEDS_CONFIG: {
      icon: <InfoCircleIcon className="size-4 text-brand-500" aria-hidden />,
      title: t("connectionStatusSshTitle"),
      body: t("connectionStatusSshBody"),
    },
    INCOMPLETE: {
      icon: <InfoCircleIcon className="size-4 text-gray-500" aria-hidden />,
      title: t("connectionStatusIncompleteTitle"),
      body: t("connectionStatusIncompleteBody"),
    },
  }[status];

  return (
    <section className="space-y-2" aria-label={t("sections.connectionStatus")}>
      <div className="rounded-md border border-gray-200 bg-gray-50/60 px-3 py-2.5 transition-colors duration-200 motion-reduce:transition-none dark:border-gray-800 dark:bg-white/3">
        <div className="flex items-start gap-2">
          {config.icon}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
              {config.title}
            </p>
            <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">{config.body}</p>
            {status === "SSH_NEEDS_CONFIG" ? (
              <Button
                type="button"
                variant="link"
                className="mt-1 h-auto p-0 text-xs text-brand-500"
                onClick={onReviewSecurity}
              >
                {t("reviewSecuritySettings")}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function AdvancedPrivateIpSection({
  privateIpMode,
  control,
  register,
  setValue,
  errors,
  t,
}: {
  privateIpMode: GpuInstanceFormSchema["privateIpMode"];
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  register: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["register"];
  setValue: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["setValue"];
  errors: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["formState"]["errors"];
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-2 border-b border-gray-100 pb-4 dark:border-gray-800">
      <p className={fieldLabel}>{t("privateIpAssignment")}</p>
      <div className="flex flex-wrap gap-2">
        {(["AUTO", "MANUAL"] as const).map((mode) => (
          <Button
            key={mode}
            type="button"
            size="sm"
            variant={privateIpMode === mode ? "default" : "outline"}
            className="rounded-md"
            onClick={() => setValue("privateIpMode", mode)}
          >
            {mode === "AUTO" ? t("privateIpAuto") : t("privateIpManual")}
          </Button>
        ))}
      </div>
      {privateIpMode === "MANUAL" ? (
        <Input
          placeholder="10.24.1.50"
          className="h-11 rounded-md"
          {...register("manualPrivateIp")}
        />
      ) : null}
      {errors.manualPrivateIp ? (
        <p className="text-sm text-brand-magenta-500">{errors.manualPrivateIp.message}</p>
      ) : null}
    </div>
  );
}

function AdvancedPublicIpSection({
  values,
  control,
  setValue,
  publicIpMode,
  reservedIps,
  errors,
  t,
}: {
  values: GpuInstanceFormSchema;
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  setValue: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["setValue"];
  publicIpMode: ReturnType<typeof resolvePublicIpMode>;
  reservedIps: ReturnType<typeof getReservedPublicIps>;
  errors: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["formState"]["errors"];
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-2 border-b border-gray-100 pb-4 dark:border-gray-800">
      <p className={fieldLabel}>{t("publicIpType")}</p>
      <div className="flex flex-wrap gap-2">
        {(["DYNAMIC", "RESERVED"] as const).map((mode) => (
          <Button
            key={mode}
            type="button"
            size="sm"
            variant={publicIpMode === mode ? "default" : "outline"}
            className="rounded-md"
            disabled={!values.publicIpEnabled}
            onClick={() => {
              setValue("publicIpEnabled", true);
              setValue("publicIpMode", mode);
              if (mode === "DYNAMIC") {
                setValue("reservedPublicIpId", "");
              }
            }}
          >
            {mode === "DYNAMIC" ? t("publicIpDynamic") : t("publicIpReserved")}
          </Button>
        ))}
      </div>
      {publicIpMode === "RESERVED" && values.publicIpEnabled ? (
        <Controller
          control={control}
          name="reservedPublicIpId"
          render={({ field }) => (
            <Select value={field.value ?? ""} onValueChange={field.onChange}>
              <SelectTrigger className="h-11 rounded-md">
                <SelectValue placeholder={t("reservedIpPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {reservedIps.map((ip) => (
                  <SelectItem key={ip.id} value={ip.id}>
                    {ip.label} · {ip.address}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      ) : null}
      {errors.reservedPublicIpId ? (
        <p className="text-sm text-brand-magenta-500">{errors.reservedPublicIpId.message}</p>
      ) : null}
    </div>
  );
}

function AdvancedSecuritySection({
  control,
  eligibleGroups,
  selectedSg,
  securityPreset,
  applySecurityPreset,
  setSgOpen,
  errors,
  showSshRestrictedHint,
  t,
}: {
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  eligibleGroups: SecurityGroupOption[];
  selectedSg: SecurityGroupOption | undefined;
  securityPreset: GpuInstanceFormSchema["securityPreset"];
  applySecurityPreset: (p: GpuInstanceFormSchema["securityPreset"]) => void;
  setSgOpen: (open: boolean) => void;
  errors: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["formState"]["errors"];
  showSshRestrictedHint: boolean;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-3 border-b border-gray-100 pb-4 dark:border-gray-800">
      <p className={fieldLabel}>{t("securityGroup")}</p>
      {showSshRestrictedHint ? (
        <Alert id="network-ssh-security-callout" variant="warning">
          <InfoCircleIcon aria-hidden />
          <AlertDescription>{t("sshRestrictedCallout")}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={securityPreset === "CUSTOM" ? "default" : "outline"}
          className="rounded-md"
          onClick={() => applySecurityPreset("CUSTOM")}
        >
          {t("presetCustomAdvanced")}
        </Button>
      </div>
      <div className="flex gap-2">
        <Controller
          control={control}
          name="securityGroupId"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger
                className={cn(
                  "h-11 flex-1 rounded-md",
                  showSshRestrictedHint && "border-brand-400 ring-1 ring-brand-400/40",
                )}
              >
                <SelectValue placeholder={t("sgPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {eligibleGroups.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <Button
          type="button"
          variant="outline"
          className={gpuCompactOutlineActionClass}
          onClick={() => setSgOpen(true)}
        >
          <PlusIcon className="size-4" aria-hidden />
        </Button>
      </div>
      {errors.securityGroupId ? (
        <p className="text-sm text-brand-magenta-500">{errors.securityGroupId.message}</p>
      ) : null}
      {selectedSg ? (
        <dl className="space-y-2 text-sm">
          <KeyValueRow label={t("sgId")} value={selectedSg.id} />
          <KeyValueRow
            label={t("sgStatus")}
            value={selectedSg.isPlatformManaged ? t("sgManaged") : t("sgCustom")}
          />
          <KeyValueRow label={t("sgOutbound")} value={selectedSg.outboundSummary ?? "—"} />
        </dl>
      ) : null}
      <Collapsible>
        <CollapsibleTrigger className="flex w-full items-center justify-between text-xs font-medium text-brand-500">
          {t("inboundRules")}
          <ChevronDownIcon className="size-4" />
        </CollapsibleTrigger>
        <CollapsibleContent panelAnimation="wizard-nested" className="mt-2 space-y-2 text-sm">
          {(selectedSg?.inboundRules?.length ?? 0) > 0 ? (
            (selectedSg?.inboundRules ?? []).map((rule) => (
              <div
                key={rule.id}
                className="rounded-md border border-gray-200 px-3 py-2 dark:border-gray-700"
              >
                <p className="font-medium">
                  {rule.protocol} {rule.fromPort}
                  {rule.toPort && rule.toPort !== rule.fromPort ? `–${rule.toPort}` : ""}
                </p>
                <p className="text-muted-foreground-xs">
                  {rule.sourceCidr} · {rule.description}
                </p>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground-xs">{t("noInboundRules")}</p>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function AdvancedHostnameSection({
  register,
  values,
  control,
  t,
}: {
  register: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["register"];
  values: GpuInstanceFormSchema;
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-3">
      <FormField label={t("hostname")}>
        <Input className="h-11 rounded-md" {...register("customHostname")} />
      </FormField>
      <div className="flex items-center justify-between gap-3">
        <Label>{t("dnsMode")}</Label>
        <Controller
          control={control}
          name="dnsMode"
          render={({ field }) => (
            <Switch
              checked={field.value === "CUSTOM"}
              onCheckedChange={(on) => field.onChange(on ? "CUSTOM" : "AUTO")}
            />
          )}
        />
      </div>
      {values.dnsMode === "CUSTOM" ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input placeholder={t("dnsPrimary")} {...register("customDnsPrimary")} />
          <Input placeholder={t("dnsSecondary")} {...register("customDnsSecondary")} />
        </div>
      ) : (
        <p className="text-muted-foreground-xs">{t("dnsAutoHint")}</p>
      )}
      <Controller
        control={control}
        name="highSpeedNetwork"
        render={({ field }) => (
          <MotionLabelRow
            label={t("highSpeed")}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
      <p className="text-muted-foreground-xs">{t("networkPerfNote")}</p>
    </div>
  );
}

function MotionLabelRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span>{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  );
}

function MotionReveal({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className={fieldLabel}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-brand-magenta-500">{error}</p> : null}
    </div>
  );
}