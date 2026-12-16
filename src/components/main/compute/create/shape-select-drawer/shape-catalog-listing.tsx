"use client";

import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Button } from "@/components/ui/button";
import { EyeIcon } from "@/icons";
import ShapeDetailDialog from "./shape-detail-dialog";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import {
  formatCpuMemory,
  formatGpuConfig,
  formatShapeBuildSummary,
  type ComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import { SelectItem } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/utils";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

type GpuFilter = "all" | "h200" | "rtx";

interface ShapeCatalogListingProps {
  shapes: ComputeShape[];
  pendingId: string | null;
  onPendingChange: (id: string) => void;
}

export default function ShapeCatalogListing({
  shapes,
  pendingId,
  onPendingChange,
}: ShapeCatalogListingProps) {
  const t = useTranslations("compute.wizard.shapeDrawer");
  const tCommon = useTranslations("common.listing.toolbar");
  const [search, setSearch] = useState("");
  const [gpuFilter, setGpuFilter] = useState<GpuFilter>("all");
  const [detailShape, setDetailShape] = useState<ComputeShape | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 200);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return shapes.filter((shape) => {
      if (gpuFilter === "h200" && shape.gpuModel !== "NVIDIA H200") {
        return false;
      }
      if (gpuFilter === "rtx" && shape.gpuModel !== "NVIDIA RTX 6000 Pro") {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        shape.id.toLowerCase().includes(q) ||
        shape.displayName.toLowerCase().includes(q) ||
        shape.gpuModel.toLowerCase().includes(q)
      );
    });
  }, [debouncedSearch, gpuFilter, shapes]);

  const showClear = search.trim() !== "" || gpuFilter !== "all";

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, {
    defaultPageSize: 5,
    resetDeps: [debouncedSearch, gpuFilter],
  });

  const securityLabel = t("securityShielded");

  const gpuFilterItems = useMemo(
    () => [
      { value: "all", label: t("filterAllGpus") },
      { value: "h200", label: t("filterH200") },
      { value: "rtx", label: t("filterRtx") },
    ],
    [t],
  );

  const toolbar = (
    <ListingToolbarRoot
      embedded
      meta={
        showClear ? (
          <ListingToolbarMeta
            clearFiltersLabel={t("clearFilters")}
            onClearFilters={() => {
              setSearch("");
              setGpuFilter("all");
            }}
            showClear={showClear}
            removeFilterLabel={tCommon("removeFilter")}
            activeChips={[]}
          />
        ) : null
      }
    >
      <ListingToolbarSearch
        value={search}
        onChange={setSearch}
        placeholder={t("searchPlaceholder")}
        clearSearchLabel={tCommon("clearSearch")}
        className="min-w-0 flex-1 basis-full lg:min-w-48 lg:flex-[2]"
      />
      <ListingToolbarSelectField
        value={gpuFilter}
        onValueChange={(v) => setGpuFilter(v as GpuFilter)}
        placeholder={t("filterGpu")}
        items={gpuFilterItems}
      >
        {gpuFilterItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>
    </ListingToolbarRoot>
  );

  if (filtered.length === 0) {
    return (
      <section className="app-surface-table overflow-hidden rounded-md border border-gray-200 dark:border-gray-800">
        <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">{toolbar}</div>
        <p className="text-muted-foreground-sm p-8 text-center text-sm">{t("noResults")}</p>
      </section>
    );
  }

  const openDetail = (shape: ComputeShape) => {
    setDetailShape(shape);
    setDetailOpen(true);
  };

  return (
    <>
    <ListingTableShell
      toolbar={toolbar}
      pagination={{
        total: totalFiltered,
        page,
        pageSize,
        onPageChange: setPage,
        onPageSizeChange,
      }}
    >
      <Table className="min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            {t("colShape")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("colShapeBuild")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("colGpu")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "whitespace-nowrap")}>
            {t("colCpuMemory")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "whitespace-nowrap")}>
            {t("colSecurity")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            <span className="sr-only">{t("colActions")}</span>
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {pageRows.map((shape) => {
            const selected = pendingId === shape.id;
            return (
              <TableRow
                key={shape.id}
                tabIndex={0}
                role="button"
                aria-pressed={selected}
                className={cn(
                  "cursor-pointer transition-colors",
                  selected
                    ? "bg-brand-50/80 dark:bg-brand-500/10"
                    : "hover:bg-brand-50/40 dark:hover:bg-brand-500/5",
                )}
                onClick={() => onPendingChange(shape.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPendingChange(shape.id);
                  }
                }}
              >
                <TableCell className={cn(cell, "font-semibold text-brand-emphasis")}>
                  {shape.displayName}
                </TableCell>
                <TableCell className={cell}>{formatShapeBuildSummary(shape)}</TableCell>
                <TableCell className={cell}>{formatGpuConfig(shape)}</TableCell>
                <TableCell className={cn(cell, "whitespace-nowrap")}>
                  {formatCpuMemory(shape)}
                </TableCell>
                <TableCell className={cn(cell, "whitespace-nowrap")}>{securityLabel}</TableCell>
                <TableCell className={cn(cell, "text-end")}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-brand-emphasis"
                    aria-label={t("viewDetails", { name: shape.displayName })}
                    onClick={(event) => {
                      event.stopPropagation();
                      openDetail(shape);
                    }}
                  >
                    <EyeIcon className="size-4" aria-hidden />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ListingTableShell>
    <ShapeDetailDialog
      shape={detailShape}
      open={detailOpen}
      onOpenChange={setDetailOpen}
    />
    </>
  );
}