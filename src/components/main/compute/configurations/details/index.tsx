"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import KeyValueRow from "@/components/common/key-value-row";
import SectionCard from "@/components/common/section-card";
import { appHeroPrimaryActionClass, appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../../catalog/compute-shapes";
import { getCompartmentLabel } from "../../lib/compartments";
import { useComputeStore } from "../../hooks/use-compute-store";

export default function ComputeConfigurationDetails({
  configurationId,
}: {
  configurationId: string;
}) {
  const t = useTranslations("compute.configurations");
  const tCap = useTranslations("compute.capacityType");
  const tWizard = useTranslations("compute.wizard");
  const router = useRouter();
  const { getConfiguration, hydrated, deleteConfiguration } = useComputeStore();
  const cfg = getConfiguration(configurationId);
  const shape = cfg ? getComputeShape(cfg.savedForm.shapeId) : undefined;

  if (!hydrated) {
    return null;
  }

  if (!cfg) {
    return (
      <div className="p-8 text-center">
        <p>Configuration not found</p>
        <Link href="/compute/configurations">Back</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardPageHero
        breadcrumbLabel={cfg.name}
        crumbs={[
          { label: "Compute", href: "/compute/instances" },
          { label: t("title"), href: "/compute/configurations" },
          { label: cfg.name },
        ]}
        title={cfg.name}
        subtitle={cfg.description ?? cfg.id}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/compute/instances/create?configId=${cfg.id}`}
              className={appHeroPrimaryActionClass}
            >
              {t("fromConfig")}
            </Link>
            <Link href={`/compute/configurations/${cfg.id}/edit`} className={appBrandOutlineButtonClass}>
              Edit
            </Link>
          </div>
        }
      />

      <SectionCard title="Template settings">
        <KeyValueRow label="Shape" value={shape?.displayName ?? cfg.savedForm.shapeId} />
        {shape ? (
          <>
            <KeyValueRow label="GPU" value={formatGpuConfig(shape)} />
            <KeyValueRow label="CPU / RAM" value={formatCpuMemory(shape)} />
          </>
        ) : null}
        <KeyValueRow label="Compartment" value={getCompartmentLabel(cfg.compartmentId)} />
        <KeyValueRow label="Capacity Type" value={tCap(cfg.savedForm.capacityType)} />
        <KeyValueRow label="Platform image" value={tWizard("platformImage")} />
        <KeyValueRow label="Security" value={tWizard("confidentialComputing")} />
        <KeyValueRow label="Boot volume" value={`${cfg.savedForm.bootVolumeSizeGb} GB`} />
        <KeyValueRow label="NFS mounts" value={String(cfg.savedForm.nfsMounts.length)} />
        <KeyValueRow label="Revision" value={String(cfg.revision)} />
        <KeyValueRow
          label="Last updated"
          value={new Date(cfg.updatedAt).toLocaleString()}
        />
      </SectionCard>

      <button
        type="button"
        className="text-sm text-brand-magenta-600"
        onClick={() => {
          if (window.confirm(`Delete configuration "${cfg.name}"?`)) {
            deleteConfiguration(cfg.id);
            router.push("/compute/configurations");
          }
        }}
      >
        Delete configuration
      </button>
    </div>
  );
}