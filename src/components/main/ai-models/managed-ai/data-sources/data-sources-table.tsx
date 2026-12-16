"use client";

import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { useManagedAiStore } from "../hooks/use-managed-ai-store";
import type { DataSourceStatus } from "../lib/types";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

const STATUS_COLORS: Record<DataSourceStatus, "success" | "info" | "error"> = {
  connected: "success",
  syncing: "info",
  disconnected: "error",
};

export default function DataSourcesTable() {
  const t = useTranslations("aiModels.managedAi.dataSources");
  const { dataSources, repositories, workloads } = useManagedAiStore();

  if (dataSources.length === 0) {
    return <AiListEmptyState message={t("empty")} />;
  }

  return (
    <div className="space-y-3">
      <ListingTableShell>
        <Table className="min-w-3xl">
          <ListingTableHeaderRow>
            <TableCell isHeader className={headerCell}>
              {t("name")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("kind")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("repository")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("usedBy")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("status")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {dataSources.map((source) => {
              const repository = repositories.find((r) => r.id === source.repositoryId);
              const users = workloads
                .filter(
                  (w) => w.repositoryId === source.repositoryId && source.usedBy.includes(w.templateKey),
                )
                .map((w) => w.name);
              return (
                <TableRow key={source.id}>
                  <TableCell className={cell}>
                    <ListingStackedCell
                      primary={source.name}
                      secondary={source.dsdfPath}
                      secondaryClassName="break-all"
                    />
                  </TableCell>
                  <TableCell className={cell}>{t(`kinds.${source.kind}`)}</TableCell>
                  <TableCell className={cell}>{repository?.name ?? "—"}</TableCell>
                  <TableCell className={cell}>{users.length > 0 ? users.join(", ") : "—"}</TableCell>
                  <TableCell className={cell}>
                    <Badge
                      variant="light"
                      color={STATUS_COLORS[source.status]}
                      size="sm"
                      className="rounded-full"
                    >
                      {t(`statuses.${source.status}`)}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ListingTableShell>
      <p className="text-muted-foreground-xs">{t("note")}</p>
    </div>
  );
}
