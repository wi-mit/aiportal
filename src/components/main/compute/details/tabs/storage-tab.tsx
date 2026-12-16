"use client";

import SectionCard from "@/components/common/section-card";
import { DatabaseIcon, FolderIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { resolveFileShareName } from "@/components/main/storage/file-systems/lib/instance-picker";
import { useFileSystemStore } from "@/components/main/storage/file-systems/hooks/use-file-system-store";
import type { ComputeInstanceRecord } from "../../mock/types";
import DetailPairGrid from "../shared/detail-pair-grid";
import MetricSummaryCard from "../shared/metric-summary-card";

interface StorageTabProps {
  record: ComputeInstanceRecord;
}

export default function StorageTab({ record }: StorageTabProps) {
  const t = useTranslations("compute.details.storage");
  const { fileSystems } = useFileSystemStore();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <MetricSummaryCard
          icon={<DatabaseIcon className="size-5" />}
          label={t("cards.bootVolume")}
          primary={`${record.bootVolume.sizeGb} GB`}
          secondary={record.bootVolume.encryptionLabel}
        />
        <MetricSummaryCard
          icon={<FolderIcon className="size-5" />}
          label={t("cards.fileShares")}
          primary={String(record.nfsMounts.length)}
          secondary={t("cards.attached")}
        />
      </div>

      <SectionCard title={t("boot.title")} description={t("boot.description")}>
        <DetailPairGrid
          pairs={[
            { label: t("fields.size"), value: `${record.bootVolume.sizeGb} GB` },
            { label: t("fields.encryption"), value: record.bootVolume.encryptionLabel },
          ]}
        />
      </SectionCard>

      <SectionCard title={t("fileShares.title")} description={t("fileShares.description")}>
        {record.nfsMounts.length ? (
          <div className="app-surface-table overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
            <table className="w-full min-w-[32rem] text-start text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-muted-foreground-xs dark:border-gray-800">
                  <th className="px-4 py-3 font-medium">{t("table.share")}</th>
                  <th className="px-4 py-3 font-medium">{t("table.mount")}</th>
                  <th className="px-4 py-3 font-medium">{t("table.access")}</th>
                </tr>
              </thead>
              <tbody>
                {record.nfsMounts.map((m) => (
                  <tr
                    key={m.guestMountPoint}
                    className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                  >
                    <td className="px-4 py-3 font-medium text-brand-emphasis">
                      {resolveFileShareName(fileSystems, m.fileShareId)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{m.guestMountPoint}</td>
                    <td className="px-4 py-3 text-muted-foreground-sm">
                      {m.accessMode === "read_only" ? t("access.readOnly") : t("access.readWrite")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted-foreground-sm">{t("fileShares.empty")}</p>
        )}
      </SectionCard>
    </div>
  );
}