"use client";

import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import {
  getNfsFileShareById,
  getNfsFileShareLabel,
} from "../../../lib/nfs-file-share-catalog";
import type { ComputeInstanceFormValues } from "../../../lib/schema";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

type Mount = ComputeInstanceFormValues["nfsMounts"][number];

export default function FileShareTable({
  mounts,
  onRemove,
}: {
  mounts: Mount[];
  onRemove: (index: number) => void;
}) {
  const t = useTranslations("compute.wizard.storage");

  if (mounts.length === 0) {
    return (
      <div className="rounded-md border border-gray-200 px-4 py-10 text-center dark:border-gray-800">
        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
          {t("tableEmptyTitle")}
        </p>
        <p className="mt-1 text-xs text-muted-foreground-sm">{t("tableEmptyHint")}</p>
      </div>
    );
  }

  return (
    <ListingTableShell>
      <Table>
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            {t("colName")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("colNfsExport")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("colMountPoint")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("colAccess")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, listingTableActionsHeaderClass)}>
            <span className="sr-only">{t("colActions")}</span>
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {mounts.map((m, idx) => {
            const share = getNfsFileShareById(m.fileShareId);
            const exportLabel = share
              ? `${share.serverHost}:${share.exportPath}`
              : "—";
            return (
              <TableRow key={`${m.fileShareId}-${m.guestMountPoint}`}>
                <TableCell className={cn(cell, "font-medium")}>
                  {getNfsFileShareLabel(m.fileShareId)}
                </TableCell>
                <TableCell className={cn(cell, "font-mono text-xs")}>{exportLabel}</TableCell>
                <TableCell className={cell}>{m.guestMountPoint}</TableCell>
                <TableCell className={cell}>
                  {m.accessMode === "read_only" ? t("accessReadOnly") : t("accessReadWrite")}
                </TableCell>
                <TableCell className={cn(cell, "text-end")}>
                  <Button type="button" size="sm" variant="ghost" onClick={() => onRemove(idx)}>
                    {t("removeMount")}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}