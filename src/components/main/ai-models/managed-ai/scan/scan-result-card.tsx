"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import KeyValueRow from "@/components/common/key-value-row";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export interface ScanResultSummary {
  repositoryName: string;
  commit: string;
  branch: string;
  workloadCount: number;
  dataSourceCount: number;
  workloads: { name: string; version: string }[];
}

interface ScanResultCardProps {
  result: ScanResultSummary;
  onViewWorkloads: () => void;
  onScanAgain: () => void;
}

export default function ScanResultCard({
  result,
  onViewWorkloads,
  onScanAgain,
}: ScanResultCardProps) {
  const t = useTranslations("aiModels.managedAi.scan.result");

  return (
    <ComponentCard title={t("title")}>
      <Alert variant="success" className="mb-4">
        <AlertTitle>{t("title")}</AlertTitle>
        <AlertDescription>
          {t("summary", {
            count: result.workloadCount,
            dataSources: result.dataSourceCount,
            name: result.repositoryName,
          })}
        </AlertDescription>
      </Alert>

      <div className="space-y-2">
        <KeyValueRow label={t("commit")} value={result.commit} />
        <KeyValueRow label={t("branch")} value={result.branch} />
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
          {t("workloadsFound")}
        </p>
        <ul className="mt-2 space-y-2">
          {result.workloads.map((workload) => (
            <li
              key={workload.name}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-800 dark:bg-white/5"
            >
              <span className="text-sm font-semibold text-gray-800 dark:text-white/90">
                {workload.name}
              </span>
              <Badge variant="light" color="gray" size="sm">
                v{workload.version}
              </Badge>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button type="button" className={appPrimaryButtonClass} onClick={onViewWorkloads}>
          {t("viewWorkloads")}
        </Button>
        <Button type="button" className={appBrandOutlineButtonClass} onClick={onScanAgain}>
          {t("scanAgain")}
        </Button>
      </div>
    </ComponentCard>
  );
}