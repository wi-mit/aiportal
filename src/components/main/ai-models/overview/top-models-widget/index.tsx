"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { getModelById } from "../../lib/model-registry";
import { useFormatter, useTranslations } from "next-intl";
import type { ModelUsageRow } from "../model-usage-widget";

interface TopModelsWidgetProps {
  rows: ModelUsageRow[];
  maxItems?: number;
}

function modelName(modelId: string) {
  return getModelById(modelId)?.name ?? modelId;
}

function RankBar({ share, maxShare }: { share: number; maxShare: number }) {
  const width =
    maxShare > 0 ? Math.min(100, (share / maxShare) * 100) : 0;
  return (
    <div
      className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
      role="presentation"
    >
      <div
        className="h-full rounded-full bg-brand-500 dark:bg-brand-400"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export default function TopModelsWidget({
  rows,
  maxItems = 5,
}: TopModelsWidgetProps) {
  const t = useTranslations("aiModels.overview");
  const format = useFormatter();
  const list = rows.slice(0, maxItems);
  const total = rows.reduce((sum, row) => sum + row.requests, 0);
  const top = list[0];
  const topShare =
    total > 0 && top ? Math.round((top.requests / total) * 100) : 0;
  const maxRequests = list[0]?.requests ?? 1;

  return (
    <SectionCard
      title={t("widgets.topModels")}
      compact
      headerAside={
        <Badge variant="light" color="gray" size="sm" className="rounded-full">
          {t("topModelsByRequests")}
        </Badge>
      }
    >
      {list.length ? (
        <div className="space-y-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-gray-100 pb-2 text-xs font-medium tracking-wide text-gray-400 uppercase dark:border-gray-800 dark:text-gray-500">
            <span>{t("topModelsColumnModel")}</span>
            <span className="text-end">{t("topModelsColumnRequests")}</span>
          </div>

          <ul className="space-y-6">
            {list.map((row, index) => {
              const name = modelName(row.modelId);
              const rank = String(index + 1).padStart(2, "0");
              return (
                <li key={row.modelId}>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-50 text-xs font-semibold text-brand-500 dark:bg-brand-500/15 dark:text-brand-200">
                      {rank}
                    </span>
                    <span className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                      {name}
                    </span>
                    <span className="kpi-value-duco text-sm text-brand-emphasis">
                      {format.number(row.requests)}
                    </span>
                  </div>
                  <RankBar share={row.requests} maxShare={maxRequests} />
                </li>
              );
            })}
          </ul>

          {top ? (
            <p className="text-muted-foreground-xs">
              {t("modelUsageShare", { percent: topShare })}
            </p>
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