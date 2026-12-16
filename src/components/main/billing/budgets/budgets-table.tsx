"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Badge } from "@/components/ui/badge";
import { DropdownMenuItem } from "@/components/ui/dropdown";
import { Progress } from "@/components/ui/progress-bar";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { formatTableMoney } from "../lib/demo-display";
import type { BillingBudget, BillingCurrency, BillingServiceType } from "../mock/types";
import { SERVICE_LABELS } from "../lib/service-labels";

type BudgetStatus = "within" | "approaching" | "exceeded";

export interface BudgetTableRow {
  budget: BillingBudget;
  spend: number;
  pct: number;
  status: BudgetStatus;
}

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface BudgetsTableProps {
  rows: BudgetTableRow[];
  displayCurrency: BillingCurrency;
  onEdit: (budget: BillingBudget) => void;
  onDelete: (budgetId: string) => void;
}

export default function BudgetsTable({ rows, displayCurrency, onEdit, onDelete }: BudgetsTableProps) {
  const t = useTranslations("billing.budgets");

  const scopeLabel = (budget: BillingBudget) => {
    if (budget.scope === "organization") {
      return t("scopeOrg");
    }
    if (budget.scopeService) {
      return SERVICE_LABELS[budget.scopeService as BillingServiceType];
    }
    return budget.scope;
  };

  return (
    <ListingTableShell>
      <Table className="w-full min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={cn(headerCell, "min-w-40")}>
            {t("col.name")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.scope")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "text-end whitespace-nowrap")}>
            {t("col.amount")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "text-end whitespace-nowrap")}>
            {t("col.spend")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "min-w-36")}>
            {t("col.utilization")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.status")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            <span className="sr-only">{t("col.actions")}</span>
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map(({ budget, status }) => (
            <TableRow
              key={budget.id}
              className="transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
            >
              <TableCell className={cell}>
                <span className={listingTableEmphasisClass}>{budget.name}</span>
              </TableCell>
              <TableCell className={cell}>{scopeLabel(budget)}</TableCell>
              <TableCell className={cn(cell, "text-end font-medium tabular-nums whitespace-nowrap")}>
                {formatTableMoney(displayCurrency)}
              </TableCell>
              <TableCell className={cn(cell, "text-end tabular-nums whitespace-nowrap")}>
                {formatTableMoney(displayCurrency)}
              </TableCell>
              <TableCell className={cell}>
                <Progress value={0} className="max-w-40" />
                <span className="text-muted-foreground-xs mt-1 block text-xs tabular-nums">0%</span>
              </TableCell>
              <TableCell className={cell}>
                <Badge
                  variant="light"
                  color={
                    status === "exceeded" ? "error" : status === "approaching" ? "warning" : "success"
                  }
                  size="sm"
                >
                  {t(`status.${status}`)}
                </Badge>
              </TableCell>
              <TableCell className={cn(cell, "text-end")}>
                <TableRowActionsMenu>
                  <DropdownMenuItem onClick={() => onEdit(budget)}>{t("edit")}</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => onDelete(budget.id)}>
                    {t("delete")}
                  </DropdownMenuItem>
                </TableRowActionsMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}