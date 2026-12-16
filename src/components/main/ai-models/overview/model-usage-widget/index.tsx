"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { getModelById } from "../../lib/model-registry";
import { useTranslations } from "next-intl";

export interface ModelUsageRow {
  modelId: string;
  requests: number;
}

interface ModelUsageWidgetProps {
  rows: ModelUsageRow[];
}

function modelName(modelId: string) {
  return getModelById(modelId)?.name ?? modelId;
}

function UsageBar({ share }: { share: number }) {
  const width = Math.min(100, Math.max(0, share));
  return (
    <div
      className="h-2 w-full overflow-hidden bg-gray-100 dark:bg-gray-800"
      role="presentation"
    >
      <div
        className="h-full bg-brand-500 transition-[width] duration-300 dark:bg-brand-400"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

function PrimaryUsagePanel({
  totalRequests,
  name,
  requests,
  share,
}: {
  totalRequests: number;
  name: string;
  requests: number;
  share: number;
}) {
  const t = useTranslations("aiModels.overview");

  return (
  <>
    <div className="grid grid-cols-2 gap-4 border-gray-200 dark:border-gray-800 sm:divide-x sm:divide-gray-200 dark:sm:divide-gray-800">
      <div className="sm:pe-6">
        <p className="kpi-value-duco text-4xl text-brand-emphasis">
          {totalRequests.toLocaleString()}
        </p>
        <p className="mt-1 text-muted-foreground-sm">
          {t("modelRequestsLabel")}
        </p>
      </div>
      <div className="sm:ps-6">
        <p className="text-xl font-semibold text-brand-emphasis">
          {name}
        </p>
        <p className="mt-1 text-muted-foreground-sm">
          {t("modelUsageShare", { percent: Math.round(share) })}
        </p>
      </div>
    </div>

    <div className="mt-6 space-y-2">
      <UsageBar share={share} />
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate text-muted-foreground">{name}</span>
        <span className="kpi-value-duco shrink-0 text-brand-emphasis">
          {t("modelRequestCount", { count: requests })}
        </span>
      </div>
    </div>
  </>
  );
}

export default function ModelUsageWidget({ rows }: ModelUsageWidgetProps) {
  const t = useTranslations("aiModels.overview");
  const total = rows.reduce((sum, row) => sum + row.requests, 0);
  const top = rows[0];
  const topShare = total > 0 && top ? (top.requests / total) * 100 : 0;
  const topName = top ? modelName(top.modelId) : "";

  return (
    <SectionCard
      title={t("widgets.modelUsage")}
      compact
      headerAside={
        rows.length > 0 ? (
          <Badge
            variant="light"
            color="primary"
            size="sm"
            className="rounded-full"
          >
            {t("activeModels", { count: rows.length })}
          </Badge>
        ) : null
      }
    >
      {rows.length && top ? (
        <div className="space-y-6">
          <PrimaryUsagePanel
            totalRequests={total}
            name={topName}
            requests={top.requests}
            share={topShare}
          />
          {rows.length > 1 ? (
            <ul className="space-y-5 border-t border-gray-200 pt-5 dark:border-gray-800">
              {rows.slice(1).map((row) => {
                const name = modelName(row.modelId);
                const share = total > 0 ? (row.requests / total) * 100 : 0;
                return (
                  <li key={row.modelId} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-brand-emphasis">
                        {name}
                      </p>
                      <p className="text-muted-foreground-xs">
                        {t("modelUsageShare", { percent: Math.round(share) })}
                      </p>
                    </div>
                    <UsageBar share={share} />
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-muted-foreground">
                        {name}
                      </span>
                      <span className="kpi-value-duco shrink-0 text-brand-emphasis">
                        {t("modelRequestCount", { count: row.requests })}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      ) : (
        <p className="py-10 text-center text-muted-foreground-sm">
          {t("empty.noData")}
        </p>
      )}
    </SectionCard>
  );
}