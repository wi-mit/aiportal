"use client";

import { appCompactBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useManagedAiStore } from "../hooks/use-managed-ai-store";
import { ManagedAiEmptyWorkloadsAction } from "../shared/managed-ai-empty-actions";
import { useFormatDateTime, VerdictBadge } from "../shared/status-badges";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

export default function ProfilingResultsTable() {
  const t = useTranslations("aiModels.managedAi.profilingList");
  const formatDate = useFormatDateTime();
  const { profilingRuns } = useManagedAiStore();

  if (profilingRuns.length === 0) {
    return <AiListEmptyState message={t("empty")} action={<ManagedAiEmptyWorkloadsAction />} />;
  }

  return (
    <ListingTableShell>
      <Table className="min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            {t("run")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("workload")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("started")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("requests")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("verdict")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            {t("actions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {profilingRuns.map((run) => (
            <TableRow key={run.id}>
              <TableCell className={cell}>
                <Link
                  href={`/ai-models/managed-ai/profiling/${run.id}`}
                  className="font-semibold text-brand-emphasis hover:underline"
                >
                  {run.id}
                </Link>
              </TableCell>
              <TableCell className={cell}>
                <ListingStackedCell primary={run.workloadName} secondary={run.scenarioName} />
              </TableCell>
              <TableCell className={cell}>{formatDate(run.startedAt)}</TableCell>
              <TableCell className={cell}>
                {t("requestsValue", { count: run.totalRequests, concurrency: run.concurrency })}
              </TableCell>
              <TableCell className={cell}>
                <VerdictBadge verdict={run.verdict} />
              </TableCell>
              <TableCell className={`${cell} text-end`}>
                <Link
                  href={`/ai-models/managed-ai/profiling/${run.id}`}
                  className={appCompactBrandOutlineButtonClass}
                >
                  {t("open")}
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}
