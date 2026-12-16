"use client";

import {
  appBrandOutlineButtonClass,
  appCompactBrandOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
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
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { useManagedAiStore } from "../hooks/use-managed-ai-store";
import type { ManagedAiRepository, ManagedAiWorkload } from "../lib/types";
import { ManagedAiEmptyScanAction } from "../shared/managed-ai-empty-actions";
import { useFormatDateTime } from "../shared/status-badges";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

function lifecycleSummary(workload: ManagedAiWorkload) {
  const has = (key: "ingestion" | "profiling" | "deployment") =>
    workload.scenarios.some((s) => s[key].status === "succeeded");
  return { ingested: has("ingestion"), profiled: has("profiling"), deployed: has("deployment") };
}

function RepositoryMetaItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0 rounded-md border border-gray-200 bg-gray-50 px-3 py-2.5 dark:border-gray-800 dark:bg-white/5">
      <p className="text-muted-foreground-xs">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-gray-800 dark:text-white/90">
        {value}
      </p>
    </div>
  );
}

export default function RepositoryList() {
  const t = useTranslations("aiModels.managedAi.repositories");
  const formatDate = useFormatDateTime();
  const { repositories, workloads, dataSources, rescanRepository, removeRepository } =
    useManagedAiStore();
  const [rescanning, setRescanning] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [removeTarget, setRemoveTarget] = useState<ManagedAiRepository | null>(null);

  if (repositories.length === 0) {
    return <AiListEmptyState message={t("empty")} action={<ManagedAiEmptyScanAction />} />;
  }

  async function onRescan(id: string) {
    setRescanning(id);
    try {
      await rescanRepository(id);
    } finally {
      setRescanning(null);
    }
  }

  const query = search.trim().toLowerCase();

  return (
    <div className="space-y-6">
      <ListingToolbarRoot>
        <ListingToolbarSearch
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
          clearSearchLabel={t("clearSearch")}
        />
      </ListingToolbarRoot>

      {repositories.map((repository) => {
        const rows = workloads.filter(
          (w) =>
            w.repositoryId === repository.id &&
            (!query ||
              w.name.toLowerCase().includes(query) ||
              w.description.toLowerCase().includes(query)),
        );
        const sourceCount = dataSources.filter((d) => d.repositoryId === repository.id).length;
        return (
          <ComponentCard
            key={repository.id}
            title={repository.name}
            desc={repository.url}
            headerAction={
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  className={`${appCompactPrimaryButtonClass} h-10 min-h-10 px-4`}
                  disabled={rescanning === repository.id}
                  onClick={() => void onRescan(repository.id)}
                >
                  {rescanning === repository.id ? t("rescanning") : t("rescan")}
                </Button>
                <Button
                  type="button"
                  className={`${appCompactBrandOutlineButtonClass} h-10 min-h-10 px-4`}
                  onClick={() => setRemoveTarget(repository)}
                >
                  {t("remove")}
                </Button>
              </div>
            }
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <RepositoryMetaItem label={t("branch")} value={repository.branch} />
              <RepositoryMetaItem label={t("path")} value={repository.path} />
              <RepositoryMetaItem
                label={t("commit")}
                value={
                  <span className="font-mono text-xs font-semibold">{repository.commit}</span>
                }
              />
              <RepositoryMetaItem
                label={t("compartment")}
                value={getCompartmentLabel(repository.compartmentId)}
              />
              <RepositoryMetaItem label={t("dataSources")} value={String(sourceCount)} />
              <RepositoryMetaItem
                label={t("lastScan")}
                value={formatDate(repository.scannedAt)}
              />
            </div>
            {rows.length === 0 ? (
              <AiListEmptyState message={t("noMatches")} className="p-8" />
            ) : (
              <ListingTableShell>
                <Table className="min-w-3xl">
                  <ListingTableHeaderRow>
                    <TableCell isHeader className={headerCell}>
                      {t("workload")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("version")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("progress")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("lastUpdated")}
                    </TableCell>
                    <TableCell isHeader className={listingTableActionsHeaderClass}>
                      {t("actions")}
                    </TableCell>
                  </ListingTableHeaderRow>
                  <TableBody>
                    {rows.map((workload) => {
                      const summary = lifecycleSummary(workload);
                      const href = `/ai-models/managed-ai/workloads/${workload.id}`;
                      return (
                        <TableRow key={workload.id}>
                          <TableCell className={cell}>
                            <ListingStackedCell
                              primary={
                                <Link href={href} className="hover:underline">
                                  {workload.name}
                                </Link>
                              }
                              secondary={workload.description}
                              secondaryClassName="line-clamp-1 max-w-md"
                            />
                          </TableCell>
                          <TableCell className={cell}>v{workload.version}</TableCell>
                          <TableCell className={cell}>
                            <div className="flex flex-wrap gap-1.5">
                              <Badge
                                variant="light"
                                color={workload.valid ? "success" : "error"}
                                size="sm"
                              >
                                {workload.valid ? t("valid") : t("invalid")}
                              </Badge>
                              {summary.ingested ? (
                                <Badge variant="light" color="info" size="sm">
                                  {t("ingested")}
                                </Badge>
                              ) : null}
                              {summary.profiled ? (
                                <Badge variant="light" color="primary" size="sm">
                                  {t("profiled")}
                                </Badge>
                              ) : null}
                              {summary.deployed ? (
                                <Badge variant="light" color="success" size="sm">
                                  {t("deployed")}
                                </Badge>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell className={cell}>{formatDate(workload.updatedAt)}</TableCell>
                          <TableCell className={`${cell} text-end`}>
                            <Link
                              href={href}
                              className={`${appCompactPrimaryButtonClass} inline-flex h-10 min-h-10 items-center px-4`}
                            >
                              {t("open")}
                            </Link>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </ListingTableShell>
            )}
          </ComponentCard>
        );
      })}

      <Dialog open={removeTarget != null} onOpenChange={(open) => !open && setRemoveTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("removeTitle")}</DialogTitle>
            <DialogDescription>
              {t("removeBody", { name: removeTarget?.name ?? "" })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              className={appBrandOutlineButtonClass}
              onClick={() => setRemoveTarget(null)}
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (removeTarget) {
                  removeRepository(removeTarget.id);
                }
                setRemoveTarget(null);
              }}
            >
              {t("removeConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
