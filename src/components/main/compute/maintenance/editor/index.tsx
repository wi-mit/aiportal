"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import KeyValueRow from "@/components/common/key-value-row";
import SectionCard from "@/components/common/section-card";
import {
  appPrimaryButtonClass,
  appBrandOutlineButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getComputeShape } from "../../catalog/compute-shapes";
import { formatComputeAvailabilityDomainLabel } from "../../catalog/resources";
import { getCompartmentLabel } from "../../lib/compartments";
import {
  computeInstanceFormSchema,
  type ComputeInstanceFormValues,
} from "../../lib/schema";
import { useComputeStore } from "../../hooks/use-compute-store";
import ComputeNetworkingStep from "../../create/steps/networking-step";
import ComputeStorageStep from "../../create/steps/storage-step";
import { computeStatusTranslationKey } from "../../shared/compute-status-badge";

export default function ComputeMaintenanceEditor({
  instanceId,
}: {
  instanceId: string;
}) {
  const t = useTranslations("compute.maintenance");
  const tStatus = useTranslations("compute.status");
  const router = useRouter();
  const { getInstance, applyMaintenance, hydrated, createConfigurationFromInstance } =
    useComputeStore();
  const tCfg = useTranslations("compute.configurations");
  const tRowActions = useTranslations("compute.listing.actions");
  const record = getInstance(instanceId);
  const [reviewOpen, setReviewOpen] = useState(false);

  const methods = useForm({
    resolver: zodResolver(computeInstanceFormSchema),
    defaultValues: record?.form,
    values: record?.form,
  });

  const shape = record ? getComputeShape(record.form.shapeId) : undefined;

  const changes = useMemo(() => {
    if (!record || !reviewOpen) {
      return [];
    }
    const next = methods.getValues();
    const rows: { field: string; current: string; next: string }[] = [];
    const add = (field: string, cur: string, nxt: string) => {
      if (cur !== nxt) {
        rows.push({ field, current: cur, next: nxt });
      }
    };
    add(
      "Availability domain",
      formatComputeAvailabilityDomainLabel(record.form.availabilityDomainId),
      formatComputeAvailabilityDomainLabel(next.availabilityDomainId),
    );
    add("Compartment", getCompartmentLabel(record.form.compartmentId), getCompartmentLabel(next.compartmentId));
    add("VCN", record.form.vpcId, next.vpcId);
    add("Subnet", record.form.subnetId, next.subnetId);
    add("Public IPv4", String(record.form.assignPublicIpv4), String(next.assignPublicIpv4));
    add("NFS mounts", String(record.form.nfsMounts.length), String(next.nfsMounts.length));
    return rows;
  }, [methods, record, reviewOpen]);

  if (!hydrated) {
    return null;
  }

  if (!record) {
    return (
      <div className="p-8 text-center">
        <p>Instance not found</p>
        <Link href="/compute/maintenance">Back</Link>
      </div>
    );
  }

  const statusKey = computeStatusTranslationKey(record.lifecycleStatus);
  const editable =
    record.lifecycleStatus === "RUNNING" || record.lifecycleStatus === "STOPPED";

  const onSave = () => {
    const values = methods.getValues();
    applyMaintenance(instanceId, values);
    setReviewOpen(false);
    router.push(`/compute/instances/${instanceId}`);
  };

  const onCreateConfiguration = () => {
    if (!record) {
      return;
    }
    const defaultName = `${record.form.instanceName}-config`;
    const name = window.prompt(tCfg("namePrompt"), defaultName);
    if (!name?.trim()) {
      return;
    }
    const created = createConfigurationFromInstance(instanceId, name.trim());
    if (created) {
      router.push(`/compute/configurations/${created.id}`);
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="space-y-6">
        <DashboardPageHero
          breadcrumbLabel={record.form.instanceName}
          crumbs={[
            { label: "Compute", href: "/compute/instances" },
            { label: t("title"), href: "/compute/maintenance" },
            { label: record.form.instanceName },
          ]}
          title={record.form.instanceName}
          subtitle={`${tStatus(statusKey)} · ${record.id}`}
        />

        <SectionCard title="Immutable settings">
          <KeyValueRow label="Shape" value={shape?.displayName ?? record.form.shapeId} />
          <p className="text-muted-foreground-xs">{t("shapeLocked")}</p>
          <KeyValueRow
            label="Boot volume size"
            value={`${record.form.bootVolumeSizeGb} GB`}
          />
          <p className="text-muted-foreground-xs">{t("bootLocked")}</p>
        </SectionCard>

        {editable ? (
          <>
            <ComputeNetworkingStep />
            <ComputeStorageStep />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="brand"
                className={appPrimaryButtonClass}
                onClick={() => setReviewOpen(true)}
              >
                {t("reviewTitle")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className={appBrandOutlineButtonClass}
                onClick={onCreateConfiguration}
              >
                {tRowActions("createConfiguration")}
              </Button>
              <Link href={`/compute/instances/${instanceId}`} className={appBrandOutlineButtonClass}>
                {t("discard")}
              </Link>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground-sm">
            Maintenance is not available while the instance is in its current state.
          </p>
        )}

        {reviewOpen ? (
          <SectionCard title={t("reviewTitle")}>
            {changes.length === 0 ? (
              <p className="text-muted-foreground-sm">No changes detected.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-start dark:border-gray-800">
                      <th className="pe-4 pb-2 font-medium">Field</th>
                      <th className="pe-4 pb-2 font-medium">Current</th>
                      <th className="pb-2 font-medium">New</th>
                    </tr>
                  </thead>
                  <tbody>
                    {changes.map((c) => (
                      <tr key={c.field} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pe-4">{c.field}</td>
                        <td className="py-2 pe-4 text-muted-foreground-sm">{c.current}</td>
                        <td className="py-2">{c.next}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" variant="brand" className={appPrimaryButtonClass} onClick={onSave}>
                {t("save")}
              </Button>
              <Button type="button" variant="outline" onClick={() => setReviewOpen(false)}>
                {t("discard")}
              </Button>
            </div>
          </SectionCard>
        ) : null}
      </div>
    </FormProvider>
  );
}