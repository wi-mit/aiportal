"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import type { DemoEvaluationResult } from "../../lib/evaluation-types";

interface DemoHistoryTableProps {
  rows: DemoEvaluationResult[];
  onView: (row: DemoEvaluationResult) => void;
  onRunAgain: (sampleId: string) => void;
  onClear: () => void;
}

export default function DemoHistoryTable({
  rows,
  onView,
  onRunAgain,
  onClear,
}: DemoHistoryTableProps) {
  const t = useTranslations("mlService.details.evaluate.history");

  if (!rows.length) {
    return (
      <p className="text-sm text-muted-foreground-sm">{t("empty")}</p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-brand-emphasis">{t("title")}</h3>
        <Button type="button" variant="outline" size="sm" className={appCompactOutlineButtonClass} onClick={onClear}>
          {t("clear")}
        </Button>
      </div>
      <div className="app-surface-table overflow-x-auto rounded-md border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell isHeader>{t("columns.sample")}</TableCell>
              <TableCell isHeader>{t("columns.task")}</TableCell>
              <TableCell isHeader>{t("columns.result")}</TableCell>
              <TableCell isHeader>{t("columns.match")}</TableCell>
              <TableCell isHeader>{t("columns.timestamp")}</TableCell>
              <TableCell isHeader className="text-end">
                {t("columns.actions")}
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.sampleTitle}</TableCell>
                <TableCell className="text-muted-foreground-sm">{row.task}</TableCell>
                <TableCell>{row.predictedLabel ?? row.fraudRiskCategory ?? "—"}</TableCell>
                <TableCell>
                  {row.isMatch === undefined ? (
                    "—"
                  ) : row.isMatch ? (
                    <Badge variant="light" color="success" size="sm">
                      {t("match")}
                    </Badge>
                  ) : (
                    <Badge variant="light" color="warning" size="sm">
                      {t("mismatch")}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground-sm tabular-nums">
                  {new Date(row.evaluatedAt).toLocaleString()}
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-1">
                    <Button type="button" variant="ghost" size="sm" onClick={() => onView(row)}>
                      {t("view")}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => onRunAgain(row.sampleId)}>
                      {t("runAgain")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}