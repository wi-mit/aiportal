"use client";

import {
  appCompactOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { DropdownMenuItem } from "@/components/ui/dropdown";
import { HARNESS_CATALOG } from "@/components/main/paas-journeys/mock/harness-catalog";
import { AIPORTAL_DEMO_MODELS } from "@/components/main/paas-journeys/mock/aiportal-models";
import { Link } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { useHarnessDeploymentsStore } from "../hooks/use-harness-deployments-store";
import type { HarnessDeploymentRecord, HarnessDeploymentStatus } from "../mock/types";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

const STATUS_COLORS: Record<
  HarnessDeploymentStatus,
  "success" | "info" | "error" | "gray" | "warning"
> = {
  running: "success",
  provisioning: "info",
  queued: "warning",
  scheduled: "warning",
  failed: "error",
  stopped: "gray",
};

interface HarnessTableProps {
  rows: HarnessDeploymentRecord[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function HarnessTable({
  rows,
  page,
  pageSize,
  totalFiltered,
  onPageChange,
  onPageSizeChange,
}: HarnessTableProps) {
  const t = useTranslations("aiModels.modelServing.harness.listing");
  const tHarness = useTranslations("aiModels.modelServing.harness.types");
  const format = useFormatter();
  const { deleteDeployment, resetLocalPassword, setHarnessStatus } =
    useHarnessDeploymentsStore();
  const [configFor, setConfigFor] = useState<HarnessDeploymentRecord | null>(null);
  const [deleteFor, setDeleteFor] = useState<HarnessDeploymentRecord | null>(null);
  const [newPassword, setNewPassword] = useState<{ name: string; password: string } | null>(
    null,
  );

  return (
    <>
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
              {t("deploymentColumn")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("harnessTypeColumn")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("compartment")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("models")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("statusColumn")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("createdAt")}
            </TableCell>
            <TableCell isHeader className={listingTableActionsHeaderClass}>
              {t("actions")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-6 py-16 text-center">
                  <h2 className="text-base font-semibold">{t("noResultsTitle")}</h2>
                  <p className="mt-2 text-muted-foreground-sm">{t("noResultsBody")}</p>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const harness = HARNESS_CATALOG.find((h) => h.id === row.harnessId);
                const harnessLabel = harness ? tHarness(harness.nameKey) : row.harnessId;
                const modelNames = row.modelIds
                  .map((id) => AIPORTAL_DEMO_MODELS.find((m) => m.id === id)?.name ?? id)
                  .join(", ");
                return (
                  <TableRow key={row.id}>
                    <TableCell className={cell}>
                      <ListingStackedCell
                        primary={
                          <Link
                            href={
                              row.status === "provisioning"
                                ? `/ai-models/agentic-harness/${row.id}/provisioning`
                                : `/ai-models/agentic-harness/${row.id}`
                            }
                            className="font-medium text-brand-emphasis hover:underline"
                          >
                            {row.name}
                          </Link>
                        }
                        secondary={row.id}
                        secondaryClassName="font-mono text-xs"
                      />
                    </TableCell>
                    <TableCell className={cell}>{harnessLabel}</TableCell>
                    <TableCell className={cell}>{row.compartmentLabel}</TableCell>
                    <TableCell className={`${cell} max-w-64`}>
                      <span className="line-clamp-2 text-sm">{modelNames}</span>
                    </TableCell>
                    <TableCell className={cell}>
                      <Badge
                        variant="light"
                        color={STATUS_COLORS[row.status] ?? "gray"}
                        size="sm"
                        className="rounded-full"
                      >
                        {t(`status.${row.status}`)}
                      </Badge>
                      {row.status === "scheduled" && row.profilingScheduledAt ? (
                        <p className="mt-1 text-xs text-gray-500">
                          {format.dateTime(new Date(row.profilingScheduledAt), {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className={cell}>
                      {format.dateTime(new Date(row.createdAt), {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell className={`${cell} text-end`}>
                      <TableRowActionsMenu>
                        <DropdownMenuItem render={<Link href={`/ai-models/agentic-harness/${row.id}`} />}>
                          {t("viewDetails")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={
                            <Link href={`/ai-models/agentic-harness/${row.id}?tab=playground`} />
                          }
                          disabled={row.status !== "running"}
                        >
                          {t("openPlayground")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={
                            <Link href={`/ai-models/agentic-harness/${row.id}?tab=api-access`} />
                          }
                        >
                          {t("apiAccess")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={
                            <Link href={`/ai-models/agentic-harness/${row.id}?tab=monitoring`} />
                          }
                          disabled={row.status === "provisioning" || row.status === "failed"}
                        >
                          {t("viewMonitoring")}
                        </DropdownMenuItem>
                        {row.status === "provisioning" ? (
                          <DropdownMenuItem
                            render={
                              <Link href={`/ai-models/agentic-harness/${row.id}/provisioning`} />
                            }
                          >
                            {t("viewProvisioning")}
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem
                          onClick={() => void navigator.clipboard?.writeText(row.endpointUrl)}
                        >
                          {t("copyUrl")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={row.status !== "running"}
                          onClick={() => setHarnessStatus(row.id, "stopped")}
                        >
                          {t("stop")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={row.status !== "stopped"}
                          onClick={() => setHarnessStatus(row.id, "running")}
                        >
                          {t("start")}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setConfigFor(row)}>
                          {t("viewConfig")}
                        </DropdownMenuItem>
                        {row.authMode === "local" ? (
                          <DropdownMenuItem
                            onClick={() =>
                              setNewPassword({ name: row.name, password: resetLocalPassword(row.id) })
                            }
                          >
                            {t("resetPassword")}
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem
                          className="text-brand-magenta-600"
                          onClick={() => setDeleteFor(row)}
                        >
                          {t("delete")}
                        </DropdownMenuItem>
                      </TableRowActionsMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </ListingTableShell>

      <Dialog open={configFor !== null} onOpenChange={(open) => !open && setConfigFor(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("configTitle", { name: configFor?.name ?? "" })}</DialogTitle>
            <DialogDescription>{t("configHint")}</DialogDescription>
          </DialogHeader>
          <pre className="custom-scrollbar max-h-[60vh] overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
            {configFor?.configJson && configFor.configJson !== "{}"
              ? configFor.configJson
              : JSON.stringify(
                  {
                    harness: configFor?.harnessId,
                    models: configFor?.models ?? configFor?.modelIds,
                    endpoint: configFor?.endpointUrl,
                    tags: configFor?.tags ?? [],
                  },
                  null,
                  2,
                )}
          </pre>
          <DialogFooter>
            <Button
              type="button"
              className={appCompactOutlineButtonClass}
              onClick={() => setConfigFor(null)}
            >
              {t("close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={newPassword !== null} onOpenChange={(open) => !open && setNewPassword(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("passwordTitle", { name: newPassword?.name ?? "" })}</DialogTitle>
          </DialogHeader>
          <Alert variant="warning">
            <AlertTitle>{t("passwordOnce")}</AlertTitle>
            <AlertDescription>
              <code className="mt-1 block rounded bg-white px-2 py-1 font-mono text-sm text-gray-900 dark:bg-gray-900 dark:text-white">
                {newPassword?.password}
              </code>
            </AlertDescription>
          </Alert>
          <DialogFooter>
            <Button
              type="button"
              className={appCompactOutlineButtonClass}
              onClick={() => void navigator.clipboard?.writeText(newPassword?.password ?? "")}
            >
              {t("copyPassword")}
            </Button>
            <Button
              type="button"
              className={appCompactPrimaryButtonClass}
              onClick={() => setNewPassword(null)}
            >
              {t("done")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteFor !== null} onOpenChange={(open) => !open && setDeleteFor(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
            <DialogDescription>
              {t("deleteBody", { name: deleteFor?.name ?? "" })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              className={appCompactOutlineButtonClass}
              onClick={() => setDeleteFor(null)}
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                if (deleteFor) deleteDeployment(deleteFor.id);
                setDeleteFor(null);
              }}
            >
              {t("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
