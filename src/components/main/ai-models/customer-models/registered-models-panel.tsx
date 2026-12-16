"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderClass,
  listingTableSectionClass,
} from "@/components/common/listing/listing-classes";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import type { CustomerModelRecord, ModelRegistrationStatus } from "../lib/customer-model-types";
import AiListEmptyState from "../shared/ai-list-empty-state";
import AiPageLoading from "../shared/ai-page-loading";

const header = listingTableHeaderClass;
const cell = listingTableBodyCellClass;

function statusColor(status: ModelRegistrationStatus) {
  if (status === "READY") return "success" as const;
  if (status === "FAILED" || status === "RESTRICTED") return "error" as const;
  if (status === "DRAFT" || status === "PENDING_VALIDATION") return "warning" as const;
  return "gray" as const;
}

export default function RegisteredModelsPanel() {
  const t = useTranslations("aiModels.myModels.listing");
  const router = useRouter();
  const { customerModels, hydrated, archiveCustomerModel, deploymentCountForModel } =
    useAiDeploymentsStore();

  const rows = useMemo(
    () => customerModels.filter((m) => m.status !== "ARCHIVED"),
    [customerModels],
  );

  if (!hydrated) {
    return <AiPageLoading />;
  }

  if (rows.length === 0) {
    return (
      <AiListEmptyState
        message={t("empty")}
        action={
          <Link href="/ai-models/my-models/create" className={appBrandOutlineButtonClass}>
            {t("registerModel")}
          </Link>
        }
      />
    );
  }

  return (
    <div className={listingTableSectionClass}>
      <Table className="min-w-3xl">
        <TableHeader className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/40">
          <TableRow>
            <TableCell isHeader className={header}>
              {t("table.name")}
            </TableCell>
            <TableCell isHeader className={header}>
              {t("table.source")}
            </TableCell>
            <TableCell isHeader className={header}>
              {t("table.status")}
            </TableCell>
            <TableCell isHeader className={header}>
              {t("table.deployments")}
            </TableCell>
            <TableCell isHeader className={header}>
              {t("table.updated")}
            </TableCell>
            <TableCell isHeader className={listingTableActionsHeaderClass}>
              {t("table.actions")}
            </TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              className="cursor-pointer hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
              onClick={() => router.push(`/ai-models/${row.id}`)}
            >
              <TableCell className={cell}>
                <p className="font-semibold text-brand-emphasis">{row.displayName}</p>
                <p className="text-xs text-gray-500">{row.identifier}</p>
              </TableCell>
              <TableCell className={cell}>
                <Badge variant="light" color="gray" size="sm">
                  {t(`sourceType.${row.sourceType}`)}
                </Badge>
                <span className="mt-1 block text-xs text-gray-500">{row.sourceReference}</span>
              </TableCell>
              <TableCell className={cell}>
                <Badge variant="light" color={statusColor(row.status)} size="sm">
                  {t(`status.${row.status}`)}
                </Badge>
              </TableCell>
              <TableCell className={cell}>{deploymentCountForModel(row.id)}</TableCell>
              <TableCell className={cell}>
                {new Date(row.updatedAt).toLocaleDateString()}
              </TableCell>
              <TableCell className={`${cell} text-end`} onClick={(e) => e.stopPropagation()}>
                <ModelRowActions row={row} onArchive={() => archiveCustomerModel(row.id)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ModelRowActions({
  row,
  onArchive,
}: {
  row: CustomerModelRecord;
  onArchive: () => void;
}) {
  const t = useTranslations("aiModels.myModels.listing.table");
  const router = useRouter();

  return (
    <TableRowActionsMenu>
      <DropdownMenuItem onClick={() => router.push(`/ai-models/my-models/${row.id}/edit`)}>
        {t("edit")}
      </DropdownMenuItem>
      {row.status === "READY" ? (
        <DropdownMenuItem
          onClick={() => router.push(`/ai-models/deployments/create?model=${row.id}`)}
        >
          {t("deploy")}
        </DropdownMenuItem>
      ) : null}
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={onArchive}>
        {t("archive")}
      </DropdownMenuItem>
    </TableRowActionsMenu>
  );
}