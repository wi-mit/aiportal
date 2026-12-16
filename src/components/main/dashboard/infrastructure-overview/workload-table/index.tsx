"use client";

import { listingTableSectionClass } from "@/components/common/listing/listing-classes";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/utils";
import { useComputeStore } from "@/components/main/compute/hooks/use-compute-store";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { PoolId } from "../data";
import { mapComputeInstancesToWorkloadRows } from "../map-compute-workloads";
import WorkloadTableCardHeader from "./card-header";
import WorkloadTableRow from "./workload-row";

const headerCell =
  "px-5 py-3.5 text-start text-sm font-medium text-muted-foreground";

const columnWidth = {
  status: "w-[12%]",
  instance: "w-[18%]",
  resources: "w-[26%]",
  compute: "w-[16%]",
  vram: "w-[16%]",
  actions: "w-[12%]",
} as const;

export default function WorkloadTable({
  poolId = "all",
}: {
  poolId?: PoolId;
}) {
  const t = useTranslations("infrastructureOverview.workloads");
  const tStatus = useTranslations("infrastructureOverview.workloads.status");
  const { instances, hydrated } = useComputeStore();
  const workloadRows = useMemo(
    () => (hydrated ? mapComputeInstancesToWorkloadRows(instances, poolId) : []),
    [hydrated, instances, poolId],
  );

  return (
    <section className={cn(listingTableSectionClass, "overflow-hidden")}>
      <WorkloadTableCardHeader />

      <div
        data-slot="workload-instances-table"
        className="min-w-0 w-full overflow-x-auto [&_table]:w-full"
      >
        <Table className="table-fixed">
          <TableHeader>
            <TableRow className="border-y border-gray-200 bg-gray-50 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:bg-gray-900/50">
              <TableCell
                isHeader
                className={cn(headerCell, columnWidth.status)}
              >
                {t("columns.status")}
              </TableCell>
              <TableCell
                isHeader
                className={cn(headerCell, columnWidth.instance)}
              >
                {t("columns.instance")}
              </TableCell>
              <TableCell
                isHeader
                className={cn(headerCell, columnWidth.resources)}
              >
                {t("columns.resources")}
              </TableCell>
              <TableCell
                isHeader
                className={cn(headerCell, columnWidth.compute)}
              >
                {t("columns.compute")}
              </TableCell>
              <TableCell
                isHeader
                className={cn(headerCell, columnWidth.vram)}
              >
                {t("columns.vram")}
              </TableCell>
              <TableCell
                isHeader
                className={cn(headerCell, columnWidth.actions, "text-end")}
              >
                {t("columns.actions")}
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workloadRows.length > 0 ? (
              workloadRows.map((row) => (
                <WorkloadTableRow
                  key={row.id}
                  row={row}
                  statusLabel={tStatus(row.status)}
                />
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="px-5 py-8 text-center text-sm text-muted-foreground-sm"
                >
                  {t("empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
