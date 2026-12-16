"use client";

import type { ListingTableShellPaginationProps } from "@/components/common/listing/listing-table-shell";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Badge } from "@/components/ui/badge";
import { formatVcnCidrDisplay } from "../lib/vcn-cidr";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import VcnRowActions from "./vcn-row-actions";
import { useFormatter, useTranslations } from "next-intl";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import type { VcnRecord } from "../mock/types";
import VcnStatusBadge from "../shared/vcn-status-badge";

interface VcnsTableProps {
  rows: VcnRecord[];
  pagination?: ListingTableShellPaginationProps;
}

export default function VcnsTable({ rows, pagination }: VcnsTableProps) {
  const t = useTranslations("network.listing");
  const format = useFormatter();

  return (
    <ListingTableShell pagination={pagination}>
      <Table className="min-w-4xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("colName")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("colState")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("colCidr")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("colDns")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("colCompartment")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("colCreated")}
          </TableCell>
          <TableCell isHeader className={cn(listingTableHeaderCellClass, "text-end")}>
            {t("colActions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className={listingTableBodyCellClass}>
                <ListingStackedCell
                  primary={
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <Link
                        href={
                          row.lifecycleStatus === "PROVISIONING"
                            ? `/infrastructure/network/${row.id}/provisioning`
                            : `/infrastructure/network/${row.id}`
                        }
                        className="text-brand-emphasis hover:underline"
                      >
                        {row.displayName}
                      </Link>
                      {row.isDefault ? (
                        <Badge variant="light" color="info" size="sm">
                          {t("defaultVcn")}
                        </Badge>
                      ) : null}
                    </span>
                  }
                  secondary={row.name}
                />
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                <VcnStatusBadge status={row.lifecycleStatus} />
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {formatVcnCidrDisplay(row)}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {row.dnsDomainName ?? "—"}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {getCompartmentLabel(row.compartmentId)}
              </TableCell>
              <TableCell className={`${listingTableBodyCellClass} text-muted-foreground-sm`}>
                {format.dateTime(new Date(row.createdAt), {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </TableCell>
              <TableCell className={`${listingTableBodyCellClass} text-end`}>
                <VcnRowActions row={row} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}