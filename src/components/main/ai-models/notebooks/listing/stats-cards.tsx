"use client";

import { ComputeCpuIcon, DocIcon } from "@/icons";
import { useTranslations } from "next-intl";
import ListingStatCard from "@/components/common/listing/listing-stat-card";

export default function NotebooksStatsCards({
  stats,
}: {
  stats: {
    total: number;
    gpusAssigned: number;
    provisioning: number;
    failed: number;
  };
}) {
  const t = useTranslations("aiModels.notebooks.listing.stats");
  const lifecycleNote =
    stats.provisioning > 0 || stats.failed > 0
      ? t("lifecycleFootnote", {
          provisioning: stats.provisioning,
          failed: stats.failed,
        })
      : t("totalHint");

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <ListingStatCard title={t("total")} value={stats.total} description={lifecycleNote} icon={<DocIcon />} />
      <ListingStatCard
        title={t("gpus")}
        value={stats.gpusAssigned}
        description={t("gpusHint")}
        icon={<ComputeCpuIcon />}
      />
    </div>
  );
}