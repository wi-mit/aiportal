"use client";

import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import {
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import type { SupportTicket, SupportTicketPriority, SupportTicketStatus } from "./types";

const STATUS_COLOR: Record<
  SupportTicketStatus,
  "warning" | "info" | "gray" | "success"
> = {
  open: "warning",
  inProgress: "info",
  waiting: "gray",
  resolved: "success",
};

const PRIORITY_COLOR: Record<
  SupportTicketPriority,
  "error" | "warning" | "gray"
> = {
  high: "error",
  medium: "warning",
  low: "gray",
};

interface TicketsTableProps {
  tickets: SupportTicket[];
}

export default function TicketsTable({ tickets }: TicketsTableProps) {
  const t = useTranslations("support");
  const format = useFormatter();

  if (tickets.length === 0) {
    return (
      <p className="text-muted-foreground-sm py-8 text-center text-sm">
        {t("empty")}
      </p>
    );
  }

  return (
    <>
    <ul className="space-y-3 xl:hidden">
      {tickets.map((ticket) => (
        <li
          key={ticket.id}
          className="space-y-2 rounded-md border border-gray-200 p-3 dark:border-gray-800"
        >
          <div className="flex items-start justify-between gap-3">
            <span className={listingTableEmphasisClass}>{ticket.id}</span>
            <Badge variant="light" color={STATUS_COLOR[ticket.status]} size="sm">
              {t(`status.${ticket.status}`)}
            </Badge>
          </div>
          <p className="text-sm text-gray-800 dark:text-white/90">
            {ticket.subject ?? t(`tickets.${ticket.subjectKey}`)}
          </p>
          <p className="text-muted-foreground-sm break-words">
            {t(`category.${ticket.category}`)}
            {ticket.resource ? ` · ${ticket.resource}` : ""}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="light" color={PRIORITY_COLOR[ticket.priority]} size="sm">
              {t(`priority.${ticket.priority}`)}
            </Badge>
            <span className="text-muted-foreground-xs text-xs">
              {format.dateTime(new Date(ticket.updatedAt), { dateStyle: "medium" })}
            </span>
          </div>
        </li>
      ))}
    </ul>
    <div className="hidden min-w-0 w-full overflow-x-auto xl:block">
      <Table className="w-max min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("col.id")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("col.subject")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("col.category")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("col.resource")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("col.priority")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("col.status")}
          </TableCell>
          <TableCell isHeader className={cn(listingTableHeaderCellClass, "whitespace-nowrap")}>
            {t("col.updated")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow
              key={ticket.id}
              className="transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
            >
              <TableCell className={cn(listingTableBodyCellClass, "whitespace-nowrap")}>
                <span className={listingTableEmphasisClass}>{ticket.id}</span>
              </TableCell>
              <TableCell className={cn(listingTableBodyCellClass, "min-w-56")}>
                {ticket.subject ?? t(`tickets.${ticket.subjectKey}`)}
              </TableCell>
              <TableCell className={cn(listingTableBodyCellClass, "whitespace-nowrap")}>
                {t(`category.${ticket.category}`)}
              </TableCell>
              <TableCell className={cn(listingTableBodyCellClass, "whitespace-nowrap")}>
                {ticket.resource}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                <Badge
                  variant="light"
                  color={PRIORITY_COLOR[ticket.priority]}
                  size="sm"
                >
                  {t(`priority.${ticket.priority}`)}
                </Badge>
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                <Badge
                  variant="light"
                  color={STATUS_COLOR[ticket.status]}
                  size="sm"
                >
                  {t(`status.${ticket.status}`)}
                </Badge>
              </TableCell>
              <TableCell className={cn(listingTableBodyCellClass, "whitespace-nowrap")}>
                {format.dateTime(new Date(ticket.updatedAt), {
                  dateStyle: "medium",
                })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    </>
  );
}
