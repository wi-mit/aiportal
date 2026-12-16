"use client";

import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { shortResourceId } from "@/components/main/infrastructure/storage/lib/records";
import { Link } from "@/i18n/navigation";
import { TrashBinIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { STORAGE_TYPES } from "../../mock/catalog";
import type { AttachedVolumeRecord } from "../../mock/types";
import { gpuCompactOutlineActionClass } from "../../shared/gpu-button-classes";

interface AttachedVolumesTableProps {
  volumes: AttachedVolumeRecord[];
  canMutate: boolean;
  onDetach: (volume: AttachedVolumeRecord) => void;
}

export default function AttachedVolumesTable({
  volumes,
  canMutate,
  onDetach,
}: AttachedVolumesTableProps) {
  const t = useTranslations("gpuInstances.details.storage");

  const actionsHeaderClass = cn(
    listingTableHeaderCellClass,
    "w-[1%] whitespace-nowrap text-end",
  );
  const actionsCellClass = cn(
    listingTableBodyCellClass,
    "w-[1%] whitespace-nowrap text-end",
  );

  return (
    <ListingTableShell className="-mx-6 -mb-6 rounded-none border-x-0 border-b-0 sm:rounded-b-md sm:border-x sm:border-b">
      <Table className="w-full">
        <ListingTableHeaderRow>
          <TableCell isHeader className={cn(listingTableHeaderCellClass, "min-w-0")}>
            {t("table.name")}
          </TableCell>
          <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[1%] whitespace-nowrap")}>
            {t("table.size")}
          </TableCell>
          <TableCell isHeader className={cn(listingTableHeaderCellClass, "min-w-0")}>
            {t("table.type")}
          </TableCell>
          <TableCell isHeader className={cn(listingTableHeaderCellClass, "min-w-0")}>
            {t("table.mount")}
          </TableCell>
          <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[1%] whitespace-nowrap")}>
            {t("table.status")}
          </TableCell>
          <TableCell isHeader className={actionsHeaderClass}>
            {t("table.actions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {volumes.map((vol) => {
            const typeLabel =
              STORAGE_TYPES.find((s) => s.id === vol.storageTypeId)?.label ??
              vol.storageTypeId;
            return (
              <TableRow
                key={vol.id}
                className="transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
              >
                <TableCell className={cn(listingTableBodyCellClass, "min-w-0")}>
                  <Link
                    href={`/infrastructure/storage/volumes/${vol.id}`}
                    className="block min-w-0 hover:underline"
                  >
                    <ListingStackedCell
                      primary={vol.name}
                      secondary={shortResourceId(vol.id)}
                      primaryClassName="truncate"
                      secondaryClassName="truncate"
                    />
                  </Link>
                </TableCell>
                <TableCell className={cn(listingTableBodyCellClass, "whitespace-nowrap")}>
                  {vol.sizeGb} GB
                </TableCell>
                <TableCell className={cn(listingTableBodyCellClass, "min-w-0 truncate")}>
                  {typeLabel}
                </TableCell>
                <TableCell
                  className={cn(
                    listingTableBodyCellClass,
                    "min-w-0 truncate font-mono text-xs",
                  )}
                >
                  {vol.mountPath}
                </TableCell>
                <TableCell className={cn(listingTableBodyCellClass, "whitespace-nowrap")}>
                  {t(`status.${vol.attachmentStatus}`)}
                </TableCell>
                <TableCell className={actionsCellClass}>
                  {canMutate ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className={gpuCompactOutlineActionClass}
                      onClick={() => onDetach(vol)}
                    >
                      <TrashBinIcon className="size-4 shrink-0" />
                      {t("volumes.detach")}
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}