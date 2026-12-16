"use client";

import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import type { SecurityListRecord, SubnetRecord } from "../mock/types";

export default function VcnSubnetsTable({
  rows,
  securityLists,
}: {
  rows: SubnetRecord[];
  securityLists: SecurityListRecord[];
}) {
  const t = useTranslations("network.details");
  const slById = new Map(securityLists.map((s) => [s.id, s]));

  return (
    <ListingTableShell>
      <Table>
        <ListingTableHeaderRow>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("subnetName")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("subnetCidr")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("subnetAz")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("subnetIps")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("subnetSecurityList")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("subnetPublic")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("subnetState")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((subnet) => (
            <TableRow key={subnet.id}>
              <TableCell className={listingTableBodyCellClass}>
                <ListingStackedCell primary={subnet.displayName} secondary={subnet.name} />
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>{subnet.cidr}</TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {subnet.availabilityZone ?? "—"}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {subnet.availableAddressCount ?? "—"}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {slById.get(subnet.securityListId)?.displayName ?? "—"}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                <Badge variant="light" color={subnet.isPublic ? "info" : "gray"} size="sm">
                  {subnet.isPublic ? t("subnetPublicYes") : t("subnetPublicNo")}
                </Badge>
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>{subnet.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}
