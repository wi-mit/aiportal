"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import type { InferenceHistoryRow } from "../../lib/inference-types";

interface InferenceHistoryTableProps {
  rows: InferenceHistoryRow[];
  onView: (row: InferenceHistoryRow) => void;
  onClear: () => void;
}

export default function InferenceHistoryTable({
  rows,
  onView,
  onClear,
}: InferenceHistoryTableProps) {
  const t = useTranslations("mlService.details.evaluate.inferenceHistory");

  if (!rows.length) {
    return <p className="text-sm text-muted-foreground-sm">{t("empty")}</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" className={appOutlineButtonClass} onClick={onClear}>
          {t("clear")}
        </Button>
      </div>
      <div className="app-surface-table overflow-x-auto rounded-md border border-gray-200 dark:border-gray-800">
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell isHeader>{t("columns.timestamp")}</TableCell>
              <TableCell isHeader>{t("columns.input")}</TableCell>
              <TableCell isHeader>{t("columns.category")}</TableCell>
              <TableCell isHeader>{t("columns.responseTime")}</TableCell>
              <TableCell isHeader>{t("columns.status")}</TableCell>
              <TableCell isHeader className="text-end">
                {t("columns.actions")}
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="text-xs whitespace-nowrap">
                  {new Date(row.evaluatedAt).toLocaleString()}
                </TableCell>
                <TableCell className="max-w-[14rem] truncate text-xs">{row.inputPreview}</TableCell>
                <TableCell className="text-xs">{row.predictedCategory ?? "—"}</TableCell>
                <TableCell className="text-xs">
                  {row.responseTimeMs != null ? `${row.responseTimeMs} ms` : "—"}
                </TableCell>
                <TableCell className="text-xs">
                  {row.status === "completed" ? t("statusCompleted") : t("statusFailed")}
                </TableCell>
                <TableCell className="text-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className={appOutlineButtonClass}
                    onClick={() => onView(row)}
                  >
                    {t("view")}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}