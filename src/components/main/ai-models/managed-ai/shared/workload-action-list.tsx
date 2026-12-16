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
import { ManagedAiEmptyWorkloadsAction } from "./managed-ai-empty-actions";
import { useFormatDateTime, VerdictBadge } from "./status-badges";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface WorkloadActionListProps {
  kind: "reports" | "optimize";
}

/** Lists workloads that have a profiled scenario; used by the Reports and Optimize tabs. */
export default function WorkloadActionList({ kind }: WorkloadActionListProps) {
  const t = useTranslations(`aiModels.managedAi.${kind === "reports" ? "reportsList" : "optimizeList"}`);
  const formatDate = useFormatDateTime();
  const { workloads, profilingRuns } = useManagedAiStore();

  const rows = workloads.flatMap((workload) =>
    workload.scenarios
      .filter((scenario) => scenario.profiling.status === "succeeded")
      .map((scenario) => ({
        workload,
        scenario,
        run: profilingRuns.find((run) => run.id === scenario.profiling.profilingRunId),
        deployed: scenario.deployment.status === "succeeded",
      })),
  );

  const visible = rows.filter(
    (row, index) => rows.findIndex((other) => other.workload.id === row.workload.id) === index,
  );

  if (visible.length === 0) {
    return <AiListEmptyState message={t("empty")} action={<ManagedAiEmptyWorkloadsAction />} />;
  }

  return (
    <ListingTableShell>
      <Table className="min-w-2xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            {t("workload")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("lastProfiled")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("verdict")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            {t("actions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {visible.map(({ workload, scenario, run, deployed }) => (
            <TableRow key={scenario.id}>
              <TableCell className={cell}>
                <ListingStackedCell
                  primary={workload.name}
                  secondary={`${scenario.name} · ${deployed ? t("deployed") : t("notDeployed")}`}
                />
              </TableCell>
              <TableCell className={cell}>{formatDate(scenario.profiling.lastActivity)}</TableCell>
              <TableCell className={cell}>
                {run ? <VerdictBadge verdict={run.verdict} /> : "—"}
              </TableCell>
              <TableCell className={`${cell} text-end`}>
                <Link
                  href={`/ai-models/managed-ai/${kind}/${workload.id}`}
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
