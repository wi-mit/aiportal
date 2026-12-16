"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import { appPrimaryButtonClass, appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link, useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { listComputeCompartments } from "../lib/compartments";
import { normalizeComputeFormValues } from "../lib/normalize-compute-form";
import {
  buildDefaultComputeFormValues,
  computeInstanceFormSchema,
  type ComputeInstanceFormValues,
} from "../lib/schema";
import { useComputeStore } from "../hooks/use-compute-store";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import ComputeBasicStep from "../create/steps/basic-step";
import ComputeShapeStep from "../create/steps/shape-step";
import ComputeNetworkingStep from "../create/steps/networking-step";
import ComputeStorageStep from "../create/steps/storage-step";

export default function ComputeConfigurationWizard({
  mode,
  configurationId,
}: {
  mode: "create" | "edit";
  configurationId?: string;
}) {
  const t = useTranslations("compute.configurations");
  const router = useRouter();
  const { getConfiguration, createConfiguration, updateConfiguration, hydrated } =
    useComputeStore();
  const existing = configurationId ? getConfiguration(configurationId) : undefined;
  const defaultCompartment = listComputeCompartments()[0]?.id ?? DEMO_COMPARTMENT_ID;

  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [error, setError] = useState<string | null>(null);

  const initialForm = useMemo(() => {
    if (existing?.savedForm) {
      return normalizeComputeFormValues({
        ...buildDefaultComputeFormValues(existing.compartmentId),
        ...existing.savedForm,
        instanceName: "",
      });
    }
    return normalizeComputeFormValues(buildDefaultComputeFormValues(defaultCompartment));
  }, [defaultCompartment, existing]);

  const methods = useForm({
    resolver: zodResolver(computeInstanceFormSchema),
    defaultValues: initialForm,
    values: mode === "edit" && existing ? initialForm : undefined,
  });

  const onSave = async () => {
    if (!name.trim()) {
      setError("Configuration name is required.");
      return;
    }
    const ok = await methods.trigger();
    if (!ok) {
      setError("Fix validation errors before saving.");
      return;
    }
    const form = methods.getValues();
    const { instanceName: _ignored, ...savedForm } = form;

    if (mode === "edit" && configurationId && existing) {
      updateConfiguration(configurationId, {
        name: name.trim(),
        description: description.trim() || undefined,
        savedForm: {
          ...savedForm,
          templateInstanceNameHint: form.instanceName || undefined,
        },
      });
      router.push(`/compute/configurations/${configurationId}`);
      return;
    }

    const created = createConfiguration({
      name: name.trim(),
      description: description.trim() || undefined,
      compartmentId: form.compartmentId,
      savedForm: {
        ...savedForm,
        templateInstanceNameHint: form.instanceName || undefined,
      },
    });
    router.push(`/compute/configurations/${created.id}`);
  };

  if (!hydrated) {
    return null;
  }

  if (mode === "edit" && configurationId && !existing) {
    return (
      <div className="p-8 text-center">
        <p>Configuration not found</p>
        <Link href="/compute/configurations">Back</Link>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="space-y-6">
        <DashboardPageHero
          breadcrumbLabel={mode === "create" ? t("create") : "Edit configuration"}
          crumbs={[
            { label: "Compute", href: "/compute/instances" },
            { label: t("title"), href: "/compute/configurations" },
            { label: mode === "create" ? t("create") : (existing?.name ?? "Edit") },
          ]}
          title={mode === "create" ? t("create") : `Edit · ${existing?.name ?? ""}`}
          subtitle="Templates do not create VMs or allocate GPUs."
        />

        <SectionCard title="Configuration identity">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cfg-name">Configuration Name</Label>
              <Input
                id="cfg-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="training-cluster-template"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cfg-desc">Description</Label>
              <Textarea
                id="cfg-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <p className="text-muted-foreground-xs">
              Instance name in Basic Information is only a hint; you will choose a new name at launch.
            </p>
          </div>
        </SectionCard>

        <ComputeBasicStep />
        <ComputeShapeStep />
        <ComputeNetworkingStep />
        <ComputeStorageStep />

        {error ? <p className="text-sm text-brand-magenta-600">{error}</p> : null}

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="brand" className={appPrimaryButtonClass} onClick={onSave}>
            Save configuration
          </Button>
          <Link href="/compute/configurations" className={appBrandOutlineButtonClass}>
            Cancel
          </Link>
        </div>
      </div>
    </FormProvider>
  );
}