"use client";

import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { DropdownMenuItem } from "@/components/ui/dropdown";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useManagedAiStore } from "../hooks/use-managed-ai-store";
import { ManagedAiEmptyWorkloadsAction } from "../shared/managed-ai-empty-actions";
import { EndpointStatusBadge, useFormatDateTime } from "../shared/status-badges";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

export default function EndpointsTable() {
  const t = useTranslations("aiModels.managedAi.deployments");
  const formatDate = useFormatDateTime();
  const router = useRouter();
  const { endpoints } = useManagedAiStore();

  if (endpoints.length === 0) {
    return <AiListEmptyState message={t("empty")} action={<ManagedAiEmptyWorkloadsAction />} />;
  }

  return (
    <div className="space-y-3">
      <ListingTableShell>
        <Table className="min-w-3xl">
          <ListingTableHeaderRow>
            <TableCell isHeader className={headerCell}>
              {t("endpoint")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("workload")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("compartment")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("status")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("interactions")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("lastActivity")}
            </TableCell>
            <TableCell isHeader className={listingTableActionsHeaderClass}>
              {t("actions")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {endpoints.map((endpoint) => (
              <TableRow key={endpoint.id}>
                <TableCell className={cell}>
                  <ListingStackedCell
                    primary={endpoint.name}
                    secondary={endpoint.endpointUrl}
                    secondaryClassName="break-all"
                  />
                </TableCell>
                <TableCell className={cell}>
                  <ListingStackedCell
                    primary={
                      <Link
                        href={`/ai-models/managed-ai/workloads/${endpoint.workloadId}`}
                        className="hover:underline"
                      >
                        {endpoint.workloadName}
                      </Link>
                    }
                    secondary={endpoint.scenarioName}
                  />
                </TableCell>
                <TableCell className={cell}>{getCompartmentLabel(endpoint.compartmentId)}</TableCell>
                <TableCell className={cell}>
                  <EndpointStatusBadge status={endpoint.status} />
                </TableCell>
                <TableCell className={cell}>{endpoint.interactions}</TableCell>
                <TableCell className={cell}>
                  {formatDate(endpoint.lastActivityAt ?? endpoint.createdAt)}
                </TableCell>
                <TableCell className={`${cell} text-end`}>
                  <TableRowActionsMenu>
                    <DropdownMenuItem
                      onClick={() =>
                        router.push(`/ai-models/managed-ai/deployments/${endpoint.id}`)
                      }
                    >
                      {t("viewDetails")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={endpoint.status !== "running"}
                      onClick={() =>
                        router.push(
                          `/ai-models/managed-ai/deployments/${endpoint.id}?tab=playground`,
                        )
                      }
                    >
                      {t("openPlayground")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => void navigator.clipboard?.writeText(endpoint.endpointUrl)}
                    >
                      {t("copyUrl")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        router.push(`/ai-models/managed-ai/reports/${endpoint.workloadId}`)
                      }
                    >
                      {t("openReport")}
                    </DropdownMenuItem>
                  </TableRowActionsMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListingTableShell>
      <p className="text-muted-foreground-xs">{t("billingNote")}</p>
    </div>
  );
}
