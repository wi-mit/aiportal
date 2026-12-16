"use client";

import InstanceStatusBadge from "@/components/common/instance-status-badge";
import LoadPercentBar from "@/components/common/load-percent-bar";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HorizontalDotsIcon, RegenerateIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import InstanceCategoryTabs from "../instance-category-tabs";
import { manageInstanceRows, type ManageInstanceRow } from "../data";

import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";

const headerCell = listingTableHeaderCellClass;
const bodyCell = listingTableBodyCellClass;

export default function ManageInstancesTable() {
  const t = useTranslations("manageElasticInstances.table");
  const tStatus = useTranslations("manageElasticInstances.status");

  return (
    <section className="overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-5 py-4 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-brand-emphasis">
          {t("cardTitle")}
        </h2>
        <p className="text-muted-foreground-xs">
          {t("cardHint")}
        </p>
      </div>
      <div className="border-b border-gray-200 px-5 py-3 dark:border-gray-800">
        <InstanceCategoryTabs />
      </div>
      <div className="w-full overflow-x-auto" data-slot="manage-instances-table">
        <Table className="min-w-200">
          <TableHeader>
            <TableRow className="border-b border-gray-200 bg-gray-50 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
              <TableCell isHeader className={headerCell}>
                {t("columns.status")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("columns.instance")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("columns.resources")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("columns.compute")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("columns.vram")}
              </TableCell>
              <TableCell isHeader className={`${headerCell} text-end`}>
                {t("columns.actions")}
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {manageInstanceRows.map((row) => (
              <ManageInstanceTableRow
                key={row.id}
                row={row}
                statusLabel={tStatus(row.status)}
              />
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-3 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
        <span>{t("pageSize")}</span>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" size="icon-xs" disabled>
            ‹
          </Button>
          <span className="font-medium text-brand-emphasis">
            1
          </span>
          <Button type="button" variant="ghost" size="icon-xs">
            ›
          </Button>
        </div>
      </div>
    </section>
  );
}

function ManageInstanceTableRow({
  row,
  statusLabel,
}: {
  row: ManageInstanceRow;
  statusLabel: string;
}) {
  const t = useTranslations("manageElasticInstances.table");
  const loadVariant = row.computeLoad >= 90 ? "warning" : "brand";

  return (
    <TableRow className="border-b border-gray-200 last:border-b-0 dark:border-gray-800">
      <TableCell className={bodyCell}>
        <InstanceStatusBadge label={statusLabel} tone={row.status} />
      </TableCell>
      <TableCell className={bodyCell}>
        <Link
          href="/elastic-compute/manage-instances"
          className="font-semibold text-brand-500 hover:text-brand-emphasis-muted"
        >
          {row.instanceName}
        </Link>
      </TableCell>
      <TableCell className={`${bodyCell} text-gray-600 dark:text-gray-400`}>
        {row.resources}
      </TableCell>
      <TableCell className={bodyCell}>
        <LoadPercentBar value={row.computeLoad} variant={loadVariant} />
      </TableCell>
      <TableCell className={bodyCell}>
        <LoadPercentBar
          value={row.vramLoad}
          variant={row.vramLoad >= 90 ? "warning" : "brand"}
        />
      </TableCell>
      <TableCell className={`${bodyCell} text-end`}>
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto px-2 py-1 text-sm text-brand-500"
          >
            {t("terminal")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-brand-500"
            aria-label={t("refreshRow")}
          >
            <RegenerateIcon className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-brand-500"
            aria-label={t("moreActions")}
          >
            <HorizontalDotsIcon className="size-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
