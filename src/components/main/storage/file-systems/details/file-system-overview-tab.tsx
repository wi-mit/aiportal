"use client";

import SectionCard from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import DetailPairGrid from "@/components/main/infrastructure/gpu-instances/details/shared/detail-pair-grid";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { appCompactBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { useFormatter, useTranslations } from "next-intl";
import type { FileSystemExportRecord, FileSystemRecord, MountTargetRecord } from "../mock/types";
import FileSystemSourceBadge from "../shared/source-badge";
import FileSystemStatusBadge from "../shared/status-badge";
import type { FileSystemDetailsTab } from "./types";

interface FileSystemOverviewTabProps {
  record: FileSystemRecord;
  primaryExport?: FileSystemExportRecord;
  primaryMountTarget?: MountTargetRecord;
  onNavigateTab: (tab: FileSystemDetailsTab) => void;
}

function formatResourceLock(
  lock: FileSystemRecord["resourceLock"],
  tLock: (key: "none" | "delete" | "full") => string,
) {
  if (lock === "delete" || lock === "full" || lock === "none") {
    return tLock(lock);
  }
  return lock;
}

export default function FileSystemOverviewTab({
  record,
  primaryExport,
  primaryMountTarget,
  onNavigateTab,
}: FileSystemOverviewTabProps) {
  const t = useTranslations("fileSystems.details");
  const tList = useTranslations("fileSystems.listing");
  const tWizard = useTranslations("fileSystems.wizard");
  const format = useFormatter();
  const recent = record.activity.slice(0, 5);
  const created = format.dateTime(new Date(record.createdAt), {
    dateStyle: "short",
    timeStyle: "short",
  });
  const updated = format.dateTime(new Date(record.updatedAt), {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={t("overview.fileSystemDetails")}>
          <DetailPairGrid
            pairs={[
              { label: t("resourceId"), value: <CopyInline value={record.id} /> },
              { label: tList("colSource"), value: <FileSystemSourceBadge source={record.sourceProvider} /> },
              {
                label: tList("colCompartment"),
                value: getCompartmentLabel(record.compartmentId),
              },
              {
                label: tList("colState"),
                value: <FileSystemStatusBadge status={record.lifecycleStatus} />,
              },
              { label: t("overview.region"), value: t("overview.regionValue") },
              { label: t("encryption"), value: record.encryptionPolicyLabel },
              {
                label: tList("colUtilization"),
                value: record.utilizationLabel ?? tList("notAvailable"),
              },
              {
                label: t("resourceLock"),
                value: formatResourceLock(record.resourceLock, (key) => tWizard(`lock.${key}`)),
              },
              { label: tList("colCreated"), value: created },
              { label: t("overview.updatedAt"), value: updated },
            ]}
          />
        </SectionCard>

        <SectionCard title={t("overview.storageConnectivity")}>
          <DetailPairGrid
            pairs={[
              {
                label: t("nfsEndpoint"),
                value: (() => {
                  const endpoint = record.nfsEndpoint ?? primaryMountTarget?.privateIpv4;
                  return endpoint ? <CopyInline value={endpoint} /> : tList("notAvailable");
                })(),
              },
              {
                label: t("exportPath"),
                value: primaryExport?.exportPath ?? tList("notConfigured"),
              },
              {
                label: t("connectionType"),
                value:
                  record.connectionType === "direct"
                    ? t("directConnectivity")
                    : t("crossConnect"),
              },
              {
                label: t("mountTargetName"),
                value: primaryMountTarget?.name ?? tList("notConfigured"),
              },
              {
                label: t("hostname"),
                value: primaryMountTarget?.hostname ?? "—",
              },
            ]}
          />
          <Button
            type="button"
            variant="brandOutline"
            className={`${appCompactBrandOutlineButtonClass} mt-4`}
            onClick={() => onNavigateTab("access")}
          >
            {t("overview.viewAccess")}
          </Button>
        </SectionCard>
      </div>

      <SectionCard title={t("overview.recentActivity")}>
        {recent.length ? (
          <ul className="space-y-3">
            {recent.map((event) => (
              <li
                key={event.id}
                className="border-s-2 border-brand-200 ps-3 dark:border-brand-500/40"
              >
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {event.summary}
                </p>
                <p className="text-muted-foreground-xs">
                  {format.dateTime(new Date(event.timestamp), {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </p>
                {event.detail ? (
                  <p className="text-muted-foreground-sm">{event.detail}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground-sm">{t("overview.noActivity")}</p>
        )}
        <Button
          type="button"
          variant="brandOutline"
          className={`${appCompactBrandOutlineButtonClass} mt-4`}
          onClick={() => onNavigateTab("activity")}
        >
          {t("overview.viewActivity")}
        </Button>
      </SectionCard>
    </div>
  );
}