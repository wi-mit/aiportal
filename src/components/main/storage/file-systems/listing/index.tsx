"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import {
  appBrandOutlineButtonClass,
  appHeroPrimaryActionClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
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
import { PlusIcon } from "@/icons";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import type { ApprovalAction } from "@/lib/approval-requests/types";
import type { FileSystemRecord } from "../mock/types";
import FileSystemRowActions from "./file-system-row-actions";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { useFileSystemStore } from "../hooks/use-file-system-store";
import FileSystemSourceBadge from "../shared/source-badge";
import FileSystemStatusBadge from "../shared/status-badge";
import FileSystemsToolbar from "./file-systems-toolbar";
import { cn } from "@/utils";

const pairedDialogActionClass =
  "h-11 min-h-11 max-h-11 shrink-0 px-5 py-0 leading-none w-full sm:w-auto";

function hasActiveFilters(input: {
  search: string;
  compartmentId: string;
  source: string;
  status: string;
}) {
  return (
    input.search.trim() !== "" ||
    input.compartmentId !== "all" ||
    input.source !== "all" ||
    input.status !== "all"
  );
}

export default function FileSystemsListing() {
  const t = useTranslations("fileSystems.listing");
  const tCommon = useTranslations("common");
  const format = useFormatter();
  const { fileSystems, mountTargets, hydrated, refreshFromStorage } = useFileSystemStore();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<FileSystemRecord | null>(null);
  const [approvalTarget, setApprovalTarget] = useState<{
    record: FileSystemRecord;
    action: ApprovalAction;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [compartmentId, setCompartmentId] = useState("all");
  const [source, setSource] = useState("all");
  const [status, setStatus] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 200);
  const compartments = useMemo(() => listComputeCompartments(), []);

  const filtered = useMemo(() => {
    let rows = fileSystems;
    const q = debouncedSearch.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q),
      );
    }
    if (compartmentId !== "all") {
      rows = rows.filter((r) => r.compartmentId === compartmentId);
    }
    if (source === "aiportal") {
      rows = rows.filter((r) => r.sourceProvider === "aiportal");
    }
    if (source === "national_hypercloud") {
      rows = rows.filter((r) => r.sourceProvider === "national_hypercloud");
    }
    if (status !== "all") {
      rows = rows.filter((r) => r.lifecycleStatus === status);
    }
    return rows;
  }, [compartmentId, debouncedSearch, fileSystems, source, status]);

  const showClear = hasActiveFilters({ search, compartmentId, source, status });
  const isEmptyCatalog = fileSystems.length === 0;

  const { pageRows } = useListingPagination(filtered, {
    resetDeps: [debouncedSearch, compartmentId, source, status],
  });

  const onRefresh = () => {
    setRefreshing(true);
    refreshFromStorage();
    window.setTimeout(() => setRefreshing(false), 400);
  };

  const clearFilters = () => {
    setSearch("");
    setCompartmentId("all");
    setSource("all");
    setStatus("all");
  };

  if (!hydrated) {
    return null;
  }

  const toolbar = (
    <FileSystemsToolbar
      search={search}
      onSearchChange={setSearch}
      compartmentId={compartmentId}
      onCompartmentChange={setCompartmentId}
      source={source}
      onSourceChange={setSource}
      status={status}
      onStatusChange={setStatus}
      compartments={compartments}
      onRefresh={onRefresh}
      refreshing={refreshing}
      showClear={showClear}
      onClearFilters={clearFilters}
    />
  );

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: t("storageCrumb") },
          { label: t("title") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link href="/storage/file-systems/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />

      {toolbar}

      {isEmptyCatalog ? (
        <AiListEmptyState
          message={t("emptyTitle")}
          action={
            <Link href="/storage/file-systems/create" className={appHeroPrimaryActionClass}>
              <PlusIcon className="size-4" />
              {t("create")}
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <AiListEmptyState
          message={t("noResults")}
          action={
            <button type="button" className={appHeroPrimaryActionClass} onClick={clearFilters}>
              {t("clearFilters")}
            </button>
          }
        />
      ) : (
        <ListingTableShell>
          <Table>
            <ListingTableHeaderRow>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("colFileSystem")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("colSource")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("colCompartment")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("colState")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("colUtilization")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("colMountTarget")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("colCreated")}
              </TableCell>
              <TableCell isHeader className={`${listingTableHeaderCellClass} text-end`}>
                {t("colActions")}
              </TableCell>
            </ListingTableHeaderRow>
            <TableBody>
              {pageRows.map((row) => {
                const mt = row.primaryMountTargetId
                  ? mountTargets.find((m) => m.id === row.primaryMountTargetId)
                  : undefined;
                const compartment = compartments.find((c) => c.id === row.compartmentId);
                return (
                  <TableRow key={row.id}>
                    <TableCell className={listingTableBodyCellClass}>
                      <ListingStackedCell
                        primary={
                          <Link
                            href={`/storage/file-systems/${row.id}`}
                            className="text-brand-emphasis hover:underline"
                          >
                            {row.name}
                          </Link>
                        }
                        secondary={row.id}
                      />
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      <FileSystemSourceBadge source={row.sourceProvider} />
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {compartment?.label ?? row.compartmentId}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      <FileSystemStatusBadge status={row.lifecycleStatus} />
                    </TableCell>
                    <TableCell className={`${listingTableBodyCellClass} text-muted-foreground-sm`}>
                      {row.utilizationLabel ?? t("notAvailable")}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {mt?.name ?? t("notConfigured")}
                    </TableCell>
                    <TableCell className={`${listingTableBodyCellClass} text-muted-foreground-sm`}>
                      {format.dateTime(new Date(row.createdAt), {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell
                      className={`${listingTableBodyCellClass} text-end`}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <FileSystemRowActions
                        row={row}
                        onRequestDelete={() => setDeleteConfirmTarget(row)}
                        onRequestStop={() =>
                          setApprovalTarget({ record: row, action: "stop" })
                        }
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ListingTableShell>
      )}

      <InlineToast
        open={toast != null}
        title={toast?.title ?? ""}
        description={toast?.description}
        onDismiss={clearToast}
      />

      <Dialog
        open={deleteConfirmTarget != null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteConfirmTarget(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
            <DialogDescription>{t("confirmDelete")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row items-center justify-end gap-2">
            <Button
              type="button"
              variant="brandOutline"
              className={cn(appBrandOutlineButtonClass, pairedDialogActionClass)}
              onClick={() => setDeleteConfirmTarget(null)}
            >
              {tCommon("cancel")}
            </Button>
            <Button
              type="button"
              variant="brand"
              className={cn(appPrimaryButtonClass, pairedDialogActionClass)}
              onClick={() => {
                if (!deleteConfirmTarget) {
                  return;
                }
                setApprovalTarget({ record: deleteConfirmTarget, action: "delete" });
                setDeleteConfirmTarget(null);
              }}
            >
              {t("deleteContinue")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RequestApprovalSubmitDialog
        open={approvalTarget != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalTarget(null);
          }
        }}
        resourceName={approvalTarget?.record.name ?? ""}
        action={approvalTarget?.action ?? "delete"}
        resourceKind="file_system"
        approverSummary={
          approvalTarget
            ? approverSummary(approvalTarget.record.compartmentId ?? DEMO_COMPARTMENT_ID)
            : ""
        }
        onSubmit={(reason) => {
          if (!approvalTarget) {
            return;
          }
          submitResourceApproval(
            {
              resourceKind: "file_system",
              resourceId: approvalTarget.record.id,
              resourceName: approvalTarget.record.name,
              projectId: approvalTarget.record.compartmentId,
              action: approvalTarget.action,
              reason,
            },
            () => {
              refreshFromStorage();
              setApprovalTarget(null);
            },
          );
        }}
      />
    </div>
  );
}