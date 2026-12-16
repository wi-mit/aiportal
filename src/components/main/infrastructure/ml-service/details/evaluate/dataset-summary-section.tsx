"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { useTranslations } from "next-intl";
import type { DatasetEvaluationReportFixture } from "../../lib/evaluation-types";

interface DatasetSummarySectionProps {
  report: DatasetEvaluationReportFixture;
}

function pct(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

export default function DatasetSummarySection({ report }: DatasetSummarySectionProps) {
  const t = useTranslations("mlService.details.evaluate.datasetSummary");

  return (
    <Collapsible defaultOpen={false}>
      <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 text-start dark:border-gray-800 dark:bg-white/3">
        <span className="text-sm font-semibold text-brand-emphasis">{t("title")}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground-sm" />
      </CollapsibleTrigger>
      <CollapsibleContent className="rounded-b-md border border-t-0 border-gray-200 bg-gray-50/50 px-4 py-4 dark:border-gray-800 dark:bg-gray-900/20">
        <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <Item label={t("sampleCount")} value={report.sampleCount.toLocaleString()} />
          <Item label={t("accuracy")} value={pct(report.accuracy)} />
          <Item label={t("precision")} value={pct(report.precision)} />
          <Item label={t("recall")} value={pct(report.recall)} />
          <Item label={t("f1")} value={pct(report.f1)} />
          <Item label={t("dataset")} value={report.evaluationDatasetLabel} />
        </dl>
        {report.confusionMatrix ? (
          <div className="mt-4 overflow-x-auto">
            <p className="mb-2 text-xs font-medium text-muted-foreground-sm">{t("confusionMatrix")}</p>
            <table className="min-w-full text-xs">
              <thead>
                <tr>
                  <th className="px-2 py-1 text-start" />
                  {report.confusionMatrix.labels.map((l) => (
                    <th key={l} className="px-2 py-1 text-center font-medium">
                      {l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.confusionMatrix.rows.map((row, ri) => (
                  <tr key={report.confusionMatrix!.labels[ri]}>
                    <th className="px-2 py-1 text-start font-medium">
                      {report.confusionMatrix!.labels[ri]}
                    </th>
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-2 py-1 text-center tabular-nums">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <p className="mt-3 text-xs text-muted-foreground-sm">{t("fixtureNote")}</p>
      </CollapsibleContent>
    </Collapsible>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}