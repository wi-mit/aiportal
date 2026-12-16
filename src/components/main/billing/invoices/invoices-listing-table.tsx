"use client";

import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import {
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import { formatTableMoney } from "../lib/demo-display";
import { invoicePaymentStatusColor } from "../lib/invoice-status";
import type { BillingCurrency, Invoice } from "../mock/types";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface InvoicesListingTableProps {
  invoices: Invoice[];
  currency: BillingCurrency;
}

export default function InvoicesListingTable({
  invoices,
  currency,
}: InvoicesListingTableProps) {
  const t = useTranslations("billing.invoices");
  const format = useFormatter();
  const router = useRouter();

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total } =
    useListingPagination(invoices);

  return (
    <ListingTableShell
      pagination={{
        total,
        page,
        pageSize,
        onPageChange: setPage,
        onPageSizeChange,
      }}
    >
      <Table className="w-full min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            {t("col.number")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.period")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.issued")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.due")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "text-end")}>
            {t("col.amount")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.status")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {pageRows.map((inv) => (
            <TableRow
              key={inv.id}
              className="cursor-pointer transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
              onClick={() => router.push(`/billing/invoices/${inv.id}`)}
            >
              <TableCell className={cell}>
                <span className={listingTableEmphasisClass}>{inv.invoiceNumber}</span>
              </TableCell>
              <TableCell className={cell}>
                {format.dateTime(new Date(inv.billingPeriodStart), {
                  month: "short",
                  year: "numeric",
                })}
              </TableCell>
              <TableCell className={cn(cell, "whitespace-nowrap")}>
                {format.dateTime(new Date(inv.issuedAt), { dateStyle: "medium" })}
              </TableCell>
              <TableCell className={cn(cell, "whitespace-nowrap")}>
                {format.dateTime(new Date(inv.dueAt), { dateStyle: "medium" })}
              </TableCell>
              <TableCell className={cn(cell, "text-end font-medium tabular-nums whitespace-nowrap")}>
                {formatTableMoney(currency)}
              </TableCell>
              <TableCell className={cell}>
                <Badge variant="light" color={invoicePaymentStatusColor(inv.paymentStatus)} size="sm">
                  {inv.paymentStatus}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}