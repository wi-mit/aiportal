"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown";
import { useTranslations } from "next-intl";
import type { ApiKeyRecord } from "../deployments/mock/types";
import { MOCK_TENANT } from "../deployments/mock/tenant";
import ApiKeyStatusBadge from "./shared/api-key-status-badge";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface ApiKeysTableProps {
  rows: ApiKeyRecord[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onRotate: (id: string) => void;
  onRevoke: (id: string) => void;
}

function projectLabel(projectId: string) {
  return MOCK_TENANT.projects.find((p) => p.id === projectId)?.name ?? projectId;
}

export default function ApiKeysTable({
  rows,
  page,
  pageSize,
  totalFiltered,
  onPageChange,
  onPageSizeChange,
  onRotate,
  onRevoke,
}: ApiKeysTableProps) {
  const t = useTranslations("aiModels.apiKeys");

  return (
    <ListingTableShell
      pagination={{
        total: totalFiltered,
        page,
        pageSize,
        onPageChange,
        onPageSizeChange,
      }}
    >
      <Table className="min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            {t("name")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("key")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("project")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("scope")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("status")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            {t("actions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((key) => {
            const revoked = key.status === "revoked";
            return (
              <TableRow
                key={key.id}
                className={
                  revoked
                    ? "opacity-60"
                    : "transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5"
                }
              >
                <TableCell className={cell}>
                  <p className="font-semibold text-brand-emphasis">
                    {key.name}
                  </p>
                  {key.description?.trim() ? (
                    <p className="mt-0.5 line-clamp-2 text-xs text-gray-600 dark:text-gray-400">
                      {key.description}
                    </p>
                  ) : null}
                  <p className="text-xs text-gray-500">{key.id}</p>
                </TableCell>
                <TableCell className={cell}>
                  <span className="font-mono text-xs text-gray-600 dark:text-gray-300">
                    {key.maskedKey}
                  </span>
                </TableCell>
                <TableCell className={cell}>
                  <p>{projectLabel(key.projectId)}</p>
                  <p className="text-xs text-gray-500">{key.projectId}</p>
                </TableCell>
                <TableCell className={cell}>
                  {key.scope === "organization"
                    ? t("scopeOrg")
                    : key.scope === "project"
                      ? t("scopeProject")
                      : key.scope}
                </TableCell>
                <TableCell className={cell}>
                  <ApiKeyStatusBadge status={key.status} />
                </TableCell>
                <TableCell className={`${cell} text-end`}>
                  <TableRowActionsMenu>
                    <DropdownMenuItem
                      disabled={revoked}
                      onClick={() => onRotate(key.id)}
                    >
                      {t("rotate")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={revoked}
                      onClick={() => onRevoke(key.id)}
                    >
                      {t("revoke")}
                    </DropdownMenuItem>
                  </TableRowActionsMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}
