"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { normalizeComputeFormValues } from "../lib/normalize-compute-form";
import { buildDefaultComputeFormValues } from "../lib/schema";
import { listComputeCompartments } from "../lib/compartments";
import { useComputeStore } from "../hooks/use-compute-store";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import ComputeCreationWizard from "./compute-creation-wizard";

export default function ComputeCreatePage() {
  const searchParams = useSearchParams();
  const configId = searchParams.get("configId");
  const { getConfiguration, hydrated } = useComputeStore();
  const defaultCompartment = listComputeCompartments()[0]?.id ?? DEMO_COMPARTMENT_ID;

  const initialValues = useMemo(() => {
    if (!configId) {
      return undefined;
    }
    const cfg = getConfiguration(configId);
    if (!cfg) {
      return undefined;
    }
    const base = buildDefaultComputeFormValues(cfg.compartmentId);
    return normalizeComputeFormValues({
      ...base,
      ...cfg.savedForm,
      instanceName: "",
      templateConfigurationId: cfg.id,
    });
  }, [configId, getConfiguration]);

  if (!hydrated) {
    return null;
  }

  return <ComputeCreationWizard initialValues={initialValues} />;
}