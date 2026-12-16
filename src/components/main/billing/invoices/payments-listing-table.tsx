"use client";

import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import {
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import { formatTableMoney } from "../lib/demo-display";
import type { BillingCurrency, PaymentRecord } from "../mock/types";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface PaymentsListingTableProps {
  payments: PaymentRecord[];
  currency: BillingCurrency;
}

export default function PaymentsListingTable({
  payments,
  currency,
}: PaymentsListingTableProps) {
  const t = useTranslations("billing.invoices");
  const format = useFormatter();

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total } =
    useListingPagination(payments);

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
            {t("pay.ref")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("pay.invoice")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("pay.date")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "text-end")}>
            {t("pay.amount")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("pay.method")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("pay.status")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {pageRows.map((p) => (
            <TableRow
              key={p.id}
              className="transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
            >
              <TableCell className={cell}>{p.externalReference ?? p.id}</TableCell>
              <TableCell className={cell}>
                <Link href={`/billing/invoices/${p.invoiceId}`} className={listingTableEmphasisClass}>
                  {p.invoiceNumber}
                </Link>
              </TableCell>
              <TableCell className={cn(cell, "whitespace-nowrap")}>
                {format.dateTime(new Date(p.paymentDate), { dateStyle: "medium" })}
              </TableCell>
              <TableCell className={cn(cell, "text-end font-medium tabular-nums whitespace-nowrap")}>
                {formatTableMoney(currency)}
              </TableCell>
              <TableCell className={cell}>{p.methodLabel}</TableCell>
              <TableCell className={cell}>{p.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}