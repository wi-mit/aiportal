"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { DropdownMenuItem } from "@/components/ui/dropdown";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { resolveWorkspaceLabel } from "../../deployments/lib/deployment-workspace";
import type { ModelEndpointRecord } from "../../deployments/mock/types";
import { useAiDeploymentsStore } from "../../deployments/hooks/use-ai-deployments-store";
import EndpointHealthBadge from "../shared/endpoint-health-badge";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "cursor-pointer transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";

function formatCreatedAt(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface EndpointsTableProps {
  rows: ModelEndpointRecord[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function EndpointsTable({
  rows,
  page,
  pageSize,
  totalFiltered,
  onPageChange,
  onPageSizeChange,
}: EndpointsTableProps) {
  const t = useTranslations("aiModels.endpoints.listing");
  const router = useRouter();
  const { getDeployment } = useAiDeploymentsStore();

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
            {t("workspace")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("createdAt")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("status")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            {t("actions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((ep) => {
            const deployment = getDeployment(ep.deploymentId);
            const workspace = deployment ? resolveWorkspaceLabel(deployment) : ep.projectId;
            const href = deployment
              ? `/ai-models/deployments/${deployment.id}`
              : `/ai-models/endpoints/${ep.id}`;
            return (
              <TableRow
                key={ep.id}
                className={rowInteractive}
                tabIndex={0}
                role="link"
                onClick={() => router.push(href)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(href);
                  }
                }}
              >
                <TableCell className={cell}>
                  <ListingStackedCell
                    primary={ep.name}
                    secondary={ep.id}
                    primaryClassName="text-brand-magenta-600 dark:text-brand-magenta-400"
                  />
                </TableCell>
                <TableCell className={cell}>{workspace}</TableCell>
                <TableCell className={cell}>{formatCreatedAt(ep.createdAt, "en")}</TableCell>
                <TableCell className={cell}>
                  <EndpointHealthBadge status={ep.status} />
                </TableCell>
                <TableCell className={`${cell} text-end`}>
                  <TableRowActionsMenu>
                    <DropdownMenuItem render={<Link href={href} />}>{t("view")}</DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => void navigator.clipboard.writeText(ep.url)}
                    >
                      {t("copy")}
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