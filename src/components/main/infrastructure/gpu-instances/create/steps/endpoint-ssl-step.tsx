"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  DocIcon,
  GearTwoIcon,
  ShieldCheckIcon,
  TrashBinIcon,
  UploadIcon,
} from "@/icons";
import { cn } from "@/utils";
import type { ReactNode, RefObject } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { MOCK_TLS_CERTIFICATES } from "../../mock/catalog";
import type { GpuInstanceFormSchema } from "../../lib/schema";
import {
  endpointPublicUrl,
  isValidEndpointHostname,
} from "../../lib/endpoint-configuration";
import EndpointTlsOptionCard from "../../shared/endpoint-tls-option-card";
import { usePrimarySectionCardProps } from "../gpu-wizard-presentation";
import WizardSubsectionHeading from "../wizard-subsection-heading";
import { gpuPrimaryActionClass } from "../../shared/gpu-button-classes";

interface EndpointSslStepProps {
  onSkipContinue?: () => void;
}

const fieldLabel = "text-sm font-medium text-muted-foreground";
const revealClass =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200 motion-reduce:animate-none";

export default function EndpointSslStep({ onSkipContinue }: EndpointSslStepProps) {
  const t = useTranslations("gpuInstances.wizard.endpoint");
  const primarySection = usePrimarySectionCardProps(t("title"), t("description"));
  const {
    control,
    register,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<GpuInstanceFormSchema>();

  const enabled = watch("endpointEnabled");
  const hostname = watch("endpointHostname") ?? "";
  const tlsMode = watch("endpointTlsMode") || "MANAGED";
  const certDemoName = watch("endpointCustomCertDemoName");

  const [advancedOpen, setAdvancedOpen] = useState(false);
  const certInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    setValue("endpointExposureType", "PUBLIC", { shouldDirty: false });
    if (!getValues("endpointTlsMode")) {
      setValue("endpointTlsMode", "MANAGED", { shouldDirty: false });
    }
  }, [enabled, getValues, setValue]);

  useEffect(() => {
    if (errors.endpointBackendProtocol || errors.endpointHealthPath) {
      setAdvancedOpen(true);
    }
  }, [errors.endpointBackendProtocol, errors.endpointHealthPath]);

  const onCertPick = (file: File | undefined) => {
    if (!file || !/\.(pem|crt|cer)$/i.test(file.name)) {
      setValue("endpointCustomCertDemoName", "", { shouldDirty: true });
      setValue("endpointCustomCertReady", false, { shouldDirty: true });
      return;
    }
    if (file.size > 512_000) {
      setValue("endpointCustomCertDemoName", "", { shouldDirty: true });
      setValue("endpointCustomCertReady", false, { shouldDirty: true });
      return;
    }
    setValue("endpointCustomCertDemoName", file.name, { shouldDirty: true });
    setValue("endpointCustomCertReady", true, { shouldDirty: true });
  };

  const clearCertFile = () => {
    setValue("endpointCustomCertDemoName", "", { shouldDirty: true });
    setValue("endpointCustomCertReady", false, { shouldDirty: true });
    if (certInputRef.current) {
      certInputRef.current.value = "";
    }
  };

  const urlPreview = isValidEndpointHostname(hostname)
    ? endpointPublicUrl(hostname)
    : null;

  return (
    <div className="space-y-3">
      <SectionCard
        title={primarySection.title}
        description={primarySection.description}
        className={primarySection.className}
        compact={primarySection.compact}
      >
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge variant="light" color="gray" size="sm">
            {t("optional")}
          </Badge>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <Label className={fieldLabel}>{t("enableLabel")}</Label>
            <p className="text-muted-foreground-xs">{t("enableHelper")}</p>
          </div>
          <Controller
            name="endpointEnabled"
            control={control}
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>

        {!enabled ? (
          <div
            className={cn(
              "mt-4 space-y-3 rounded-md border border-dashed border-gray-200 bg-gray-50/80 px-3 py-3 dark:border-gray-700 dark:bg-white/2",
              revealClass,
            )}
          >
            <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
              {t("disabledTitle")}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-300">{t("disabledState")}</p>
            {onSkipContinue ? (
              <Button
                type="button"
                className={cn(gpuPrimaryActionClass, "w-full sm:w-auto")}
                onClick={() => {
                  setValue("endpointEnabled", false);
                  onSkipContinue();
                }}
              >
                {t("skipContinue")}
                <ArrowRightIcon className="size-4 rtl:rotate-180" aria-hidden />
              </Button>
            ) : null}
          </div>
        ) : (
          <div className={cn("mt-4 flex flex-col gap-6", revealClass)}>
            <section className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <WizardSubsectionHeading
                  title={t("sections.details")}
                  description={t("sections.detailsDescription")}
                />
                <Badge variant="light" color="gray" size="sm">
                  {t("publicHttpsBadge")}
                </Badge>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label={t("fields.name")} error={errors.endpointName?.message}>
                  <Input
                    placeholder={t("fields.namePlaceholder")}
                    className="h-11 rounded-md"
                    {...register("endpointName")}
                  />
                </FormField>
                <FormField
                  label={t("fields.port")}
                  error={errors.endpointApplicationPort?.message}
                >
                  <Input
                    type="number"
                    min={1}
                    max={65535}
                    className="h-11 rounded-md"
                    {...register("endpointApplicationPort", { valueAsNumber: true })}
                  />
                </FormField>
                <FormField
                  label={t("fields.domain")}
                  error={errors.endpointHostname?.message}
                  className="sm:col-span-2"
                >
                  <Input
                    placeholder={t("fields.hostnamePlaceholder")}
                    className="h-11 rounded-md"
                    {...register("endpointHostname")}
                  />
                  <p className="mt-1 text-muted-foreground-xs">
                    {t("fields.domainHelper")}
                  </p>
                </FormField>
              </div>
            </section>

            <section className="space-y-3">
              <WizardSubsectionHeading
                title={t("sections.ssl")}
                description={t("sections.sslDescription")}
              />
              <Controller
                name="endpointTlsMode"
                control={control}
                render={({ field }) => (
                  <div className="grid gap-2 lg:grid-cols-3" role="radiogroup" aria-label={t("sections.ssl")}>
                    <EndpointTlsOptionCard
                      selected={field.value === "MANAGED"}
                      title={t("tls.managed")}
                      description={t("tls.managedDesc")}
                      badge={t("tls.recommended")}
                      icon={<ShieldCheckIcon className="size-5" aria-hidden />}
                      onSelect={() => field.onChange("MANAGED")}
                    />
                    <EndpointTlsOptionCard
                      selected={field.value === "EXISTING"}
                      title={t("tls.existing")}
                      description={t("tls.existingDesc")}
                      icon={<DocIcon className="size-5" aria-hidden />}
                      onSelect={() => field.onChange("EXISTING")}
                    />
                    <EndpointTlsOptionCard
                      selected={field.value === "CUSTOM"}
                      title={t("tls.custom")}
                      description={t("tls.customDesc")}
                      icon={<UploadIcon className="size-5" aria-hidden />}
                      onSelect={() => field.onChange("CUSTOM")}
                    />
                  </div>
                )}
              />

              {tlsMode === "MANAGED" ? (
                <p className="text-muted-foreground-xs">{t("tls.managedPendingHint")}</p>
              ) : null}

              {tlsMode === "EXISTING" ? (
                <MotionReveal>
                  {MOCK_TLS_CERTIFICATES.length === 0 ? (
                    <p className="text-muted-foreground-xs">{t("tls.noEligibleCerts")}</p>
                  ) : (
                    <Controller
                      name="endpointCertificateId"
                      control={control}
                      render={({ field }) => (
                        <Combobox
                          value={field.value}
                          onValueChange={(value) => field.onChange(value ?? "")}
                        >
                          <ComboboxInput
                            placeholder={t("tls.selectCert")}
                            showTrigger
                            showClear={false}
                            className="h-11 rounded-md"
                          />
                          <ComboboxContent>
                            <ComboboxList>
                              {MOCK_TLS_CERTIFICATES.map((cert) => (
                                <ComboboxItem key={cert.id} value={cert.id}>
                                  <span className="flex flex-col text-start">
                                    <span className="font-medium">{cert.name}</span>
                                    <span className="text-muted-foreground-xs">
                                      {cert.domains.join(", ")} · {cert.expiresAt}
                                    </span>
                                  </span>
                                </ComboboxItem>
                              ))}
                            </ComboboxList>
                          </ComboboxContent>
                        </Combobox>
                      )}
                    />
                  )}
                  {errors.endpointCertificateId ? (
                    <p className="mt-1 text-sm text-brand-magenta-500">{errors.endpointCertificateId.message}</p>
                  ) : null}
                </MotionReveal>
              ) : null}

              {tlsMode === "CUSTOM" ? (
                <MotionReveal className="space-y-2">
                  <p className="text-muted-foreground-xs">
                    {t("tls.customSecureImportNote")}
                  </p>
                  <CertUploadTile
                    label={t("tls.certFile")}
                    fileName={certDemoName?.trim() || null}
                    accept=".pem,.crt,.cer"
                    inputRef={certInputRef}
                    onPick={onCertPick}
                    onRemove={clearCertFile}
                    removeLabel={t("tls.removeFile")}
                  />
                  {errors.endpointTlsMode ? (
                    <p className="text-sm text-brand-magenta-500">{errors.endpointTlsMode.message}</p>
                  ) : null}
                  <p className="text-muted-foreground-xs">{t("tls.pendingValidation")}</p>
                </MotionReveal>
              ) : null}
            </section>

            <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
              <CollapsibleTrigger
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50/80 px-3 py-2.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:bg-white/5 dark:text-white/90",
                  (errors.endpointBackendProtocol || errors.endpointHealthPath) &&
                    "border-brand-400 ring-1 ring-brand-400/30",
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <GearTwoIcon className="size-4 text-brand-500" aria-hidden />
                  {t("advanced.title")}
                </span>
                <ChevronDownIcon className="size-4 text-gray-500 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
              </CollapsibleTrigger>
              <CollapsibleContent panelAnimation="wizard-nested" className="mt-2 space-y-3 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
                <Controller
                  name="endpointBackendProtocol"
                  control={control}
                  render={({ field }) => (
                    <FormField
                      label={t("fields.backend")}
                      error={errors.endpointBackendProtocol?.message}
                    >
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-11 rounded-md">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="HTTP">HTTP</SelectItem>
                          <SelectItem value="HTTPS">HTTPS</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="mt-1 text-muted-foreground-xs">
                        {t("fields.backendHelper")}
                      </p>
                    </FormField>
                  )}
                />
                <Controller
                  name="endpointRedirectHttps"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between gap-3">
                      <Label className={fieldLabel}>{t("advanced.redirectHttps")}</Label>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </div>
                  )}
                />
                <FormField label={t("advanced.healthPath")} error={errors.endpointHealthPath?.message}>
                  <Input className="h-11 rounded-md" {...register("endpointHealthPath")} />
                </FormField>
              </CollapsibleContent>
            </Collapsible>

            <div className="flex flex-wrap items-start justify-between gap-2 rounded-md border border-gray-200 bg-gray-50/60 px-3 py-2.5 dark:border-gray-800 dark:bg-white/3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{t("previewUrl")}</p>
                <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white/90">
                  {urlPreview ?? "—"}
                </p>
                {!urlPreview ? (
                  <p className="mt-0.5 text-muted-foreground-xs">
                    {t("previewInvalidDomain")}
                  </p>
                ) : null}
              </div>
              {urlPreview ? (
                <span className="shrink-0 text-xs text-gray-600 dark:text-gray-300">
                  {t("previewPending")}
                </span>
              ) : null}
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function FormField({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className={fieldLabel}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-brand-magenta-500">{error}</p> : null}
    </div>
  );
}

function MotionReveal({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200 motion-reduce:animate-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

function CertUploadTile({
  label,
  fileName,
  accept,
  inputRef,
  onPick,
  onRemove,
  removeLabel,
}: {
  label: string;
  fileName: string | null;
  accept: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (file: File | undefined) => void;
  onRemove: () => void;
  removeLabel: string;
}) {
  return (
    <div>
      <Label className={fieldLabel}>{label}</Label>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-1 flex w-full flex-col items-center gap-2 rounded-md border border-dashed border-gray-300 px-4 py-4 text-sm text-gray-600 transition-colors hover:border-brand-500 hover:bg-brand-50/40 dark:border-gray-600 dark:text-gray-300 dark:hover:border-brand-400 dark:hover:bg-brand-500/10"
      >
        <UploadIcon className="size-5 text-gray-400" aria-hidden />
        {fileName ? (
          <span className="font-medium text-brand-600 dark:text-brand-300">{fileName}</span>
        ) : (
          <span>{label}</span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="pointer-events-none absolute size-0 overflow-hidden opacity-0"
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {fileName ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-1 h-8 gap-1"
          onClick={onRemove}
        >
          <TrashBinIcon className="size-4" aria-hidden />
          {removeLabel}
        </Button>
      ) : null}
    </div>
  );
}