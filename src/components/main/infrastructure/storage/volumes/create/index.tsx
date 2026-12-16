"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { MOCK_REGIONS, STORAGE_TYPES } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { readGpuInstancesFromStorage } from "../../lib/sync-gpu";
import { findAttachableInstances } from "../../lib/gpu-mutations";
import { createVolumeSchema } from "../../lib/schema";
import { formatMonthlyEstimate } from "../../lib/pricing";
import { useStorageStore } from "../../hooks/use-storage-store";
import { cn } from "@/utils";
import type { z } from "zod";

type FormValues = z.infer<typeof createVolumeSchema>;

export default function CreateVolumePage() {
  const t = useTranslations("storage.volumes.createPage");
  const tCrumbs = useTranslations("storage.crumbs");
  const router = useRouter();
  const { createVolume, volumes } = useStorageStore();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(createVolumeSchema),
    defaultValues: {
      name: "",
      description: "",
      regionId: MOCK_REGIONS[0]?.id ?? "",
      storageTypeId: STORAGE_TYPES[0]?.id ?? "",
      sizePreset: "200",
      attachEnabled: false,
    },
  });

  const watch = form.watch();
  const sizeGb =
    watch.sizePreset === "custom"
      ? Number(watch.customSizeGb) || 0
      : Number(watch.sizePreset);

  const instances = useMemo(() => {
    const all = readGpuInstancesFromStorage();
    return findAttachableInstances(all, watch.regionId);
  }, [watch.regionId]);

  const onSubmit = form.handleSubmit((values) => {
    const dupe = volumes.some(
      (v) => v.name.toLowerCase() === values.name.trim().toLowerCase(),
    );
    if (dupe) {
      form.setError("name", { message: "Name already in use" });
      return;
    }
    setSubmitting(true);
    const size =
      values.sizePreset === "custom"
        ? Number(values.customSizeGb)
        : Number(values.sizePreset);
    const created = createVolume({
      name: values.name,
      description: values.description,
      regionId: values.regionId,
      storageTypeId: values.storageTypeId,
      sizeGb: size,
      attachInstanceId: values.attachEnabled ? values.instanceId : undefined,
    });
    router.push(`/infrastructure/storage/volumes/${created.id}`);
  });

  const billing = formatMonthlyEstimate(watch.storageTypeId, sizeGb);

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={tCrumbs("create")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          { label: tCrumbs("volumes"), href: "/infrastructure/storage/volumes" },
          { label: tCrumbs("create") },
        ]}
      />
      <ComponentCard title={t("title")} className="max-w-3xl">
        <form className="space-y-6" onSubmit={onSubmit}>
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel>{t("name")}</FieldLabel>
                <Input {...field} placeholder="training-dataset-volume" />
                {fieldState.error ? <FieldError>{fieldState.error.message}</FieldError> : null}
              </Field>
            )}
          />
          <Controller
            name="regionId"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel>{t("region")}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCK_REGIONS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <Controller
            name="storageTypeId"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel>{t("type")}</FieldLabel>
                <div className="grid gap-3 sm:grid-cols-3">
                  {STORAGE_TYPES.filter((s) => s.available).map((stype) => (
                    <button
                      key={stype.id}
                      type="button"
                      className={cn(
                        "rounded-xl border p-3 text-start transition-colors",
                        field.value === stype.id
                          ? "border-brand-500 bg-brand-50/60 dark:bg-brand-500/10"
                          : "border-gray-200 dark:border-gray-800",
                      )}
                      onClick={() => field.onChange(stype.id)}
                    >
                      <p className="text-sm font-semibold">{stype.label}</p>
                      <p className="text-muted-foreground-xs mt-1 text-xs">
                        {stype.description}
                      </p>
                    </button>
                  ))}
                </div>
              </Field>
            )}
          />
          <Controller
            name="sizePreset"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel>{t("size")}</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {(["100", "200", "500", "custom"] as const).map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      variant={field.value === preset ? "brand" : "outline"}
                      size="sm"
                      onClick={() => field.onChange(preset)}
                    >
                      {preset === "custom" ? t("customSize") : `${preset} GB`}
                    </Button>
                  ))}
                </div>
                {field.value === "custom" ? (
                  <Controller
                    name="customSizeGb"
                    control={form.control}
                    render={({ field: customField, fieldState }) => (
                      <div className="mt-3">
                        <Input type="number" {...customField} className="max-w-40" />
                        {fieldState.error ? (
                          <FieldError>{fieldState.error.message}</FieldError>
                        ) : null}
                      </div>
                    )}
                  />
                ) : null}
              </Field>
            )}
          />
          <Controller
            name="attachEnabled"
            control={form.control}
            render={({ field }) => (
              <Field className="flex flex-row items-center gap-2">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(Boolean(v))}
                  id="attach-toggle"
                />
                <FieldLabel htmlFor="attach-toggle" className="mb-0 font-normal">
                  {t("attachToggle")}
                </FieldLabel>
              </Field>
            )}
          />
          {watch.attachEnabled ? (
            <Controller
              name="instanceId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>{t("selectInstance")}</FieldLabel>
                  <Select value={field.value ?? ""} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="—" />
                    </SelectTrigger>
                    <SelectContent>
                      {instances.map((inst) => (
                        <SelectItem key={inst.id} value={inst.id}>
                          {inst.form.instanceName} · {inst.status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error ? <FieldError>{fieldState.error.message}</FieldError> : null}
                </Field>
              )}
            />
          ) : null}
          <p className="text-muted-foreground-sm text-sm">
            {t("billing")}:{" "}
            {billing || t("pricingUnavailable")}
          </p>
          <div className="flex gap-2">
            <Button type="submit" variant="brand" disabled={submitting}>
              {t("submit")}
            </Button>
            <Link href="/infrastructure/storage/volumes" className="inline-flex items-center">
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </ComponentCard>
    </>
  );
}