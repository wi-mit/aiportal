"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Button } from "@/components/ui/button";
import { SelectItem } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { appBrandOutlineButtonClass, appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import ListingStatCard from "@/components/common/listing/listing-stat-card";
import { Link, useRouter } from "@/i18n/navigation";
import {
  CheckCircleIcon,
  DatabaseIcon,
  HardDriveIcon,
  LinkIcon,
  PlusIcon,
} from "@/icons";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { STORAGE_TYPES, MOCK_REGIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { formatStorageRegion } from "../../lib/format";
import { useStorageStore } from "../../hooks/use-storage-store";
import { computeVolumeStats, filterVolumes } from "../../lib/listing";
import { shortResourceId } from "../../lib/records";
import VolumeStatusBadge from "../../shared/volume-status-badge";

export default function VolumesListingPage() {
  const t = useTranslations("storage.volumes");
  const tCommon = useTranslations("common.listing.toolbar");
  const tCrumbs = useTranslations("storage.crumbs");
  const format = useFormatter();
  const router = useRouter();
  const { volumes, hydrated, refreshFromStorage } = useStorageStore();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [storageType, setStorageType] = useState("all");
  const [region, setRegion] = useState("all");
  const [attachment, setAttachment] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 200);

  const stats = useMemo(() => computeVolumeStats(volumes), [volumes]);

  const filtered = useMemo(
    () =>
      filterVolumes(volumes, {
        search: debouncedSearch,
        status,
        storageType,
        region,
        attachment,
      }),
    [volumes, debouncedSearch, status, storageType, region, attachment],
  );

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total: totalFiltered } =
    useListingPagination(filtered, {
      resetDeps: [debouncedSearch, status, storageType, region, attachment],
    });

  const showClear =
    search.trim() !== "" ||
    status !== "all" ||
    storageType !== "all" ||
    region !== "all" ||
    attachment !== "all";

  const onRefresh = () => {
    setRefreshing(true);
    refreshFromStorage();
    window.setTimeout(() => setRefreshing(false), 400);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setStorageType("all");
    setRegion("all");
    setAttachment("all");
  };

  const toolbar = (
    <ListingToolbarRoot
      meta={
        showClear ? (
          <ListingToolbarMeta
            clearFiltersLabel={t("toolbar.clearFilters")}
            onClearFilters={clearFilters}
            showClear={showClear}
            removeFilterLabel={tCommon("removeFilter")}
            activeChips={[]}
          />
        ) : null
      }>
      <ListingToolbarSearch
        value={search}
        onChange={setSearch}
        placeholder={t("toolbar.searchPlaceholder")}
        clearSearchLabel={tCommon("clearSearch")}
      />
      <ListingToolbarSelectField
        value={status}
        onValueChange={setStatus}
        placeholder={t("table.status")}
      >
        <SelectItem value="all">{t("toolbar.allStatus")}</SelectItem>
        <SelectItem value="available">Available</SelectItem>
        <SelectItem value="in-use">In Use</SelectItem>
        <SelectItem value="creating">Creating</SelectItem>
        <SelectItem value="resizing">Resizing</SelectItem>
        <SelectItem value="deleting">Deleting</SelectItem>
        <SelectItem value="error">Error</SelectItem>
      </ListingToolbarSelectField>
      <ListingToolbarSelectField
        value={storageType}
        onValueChange={setStorageType}
        placeholder={t("table.type")}
      >
        <SelectItem value="all">{t("toolbar.allTypes")}</SelectItem>
        {STORAGE_TYPES.filter((s) => s.available).map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>
      <ListingToolbarSelectField
        value={region}
        onValueChange={setRegion}
        placeholder={t("table.region")}
      >
        <SelectItem value="all">{t("toolbar.allRegions")}</SelectItem>
        {MOCK_REGIONS.map((r) => (
          <SelectItem key={r.id} value={r.id}>
            {r.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>
      <ListingToolbarSelectField
        value={attachment}
        onValueChange={setAttachment}
        placeholder={t("table.attachedTo")}
      >
        <SelectItem value="all">{t("toolbar.allAttachment")}</SelectItem>
        <SelectItem value="attached">{t("toolbar.attached")}</SelectItem>
        <SelectItem value="unattached">{t("toolbar.unattached")}</SelectItem>
      </ListingToolbarSelectField>
      <ListingToolbarRefresh
        refreshLabel={tCommon("searchLabel")}
        onClick={onRefresh}
        loading={refreshing}
        outlineButtonClassName={appBrandOutlineButtonClass}
      />
    </ListingToolbarRoot>
  );

  return (
    <>
    <DashboardPageHero
      breadcrumbLabel={tCrumbs("volumes")}
      title={t("title")}
      subtitle={t("subtitle")}
      crumbs={[
        { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
        { label: tCrumbs("volumes") },
      ]}
      action={
        <Link href="/infrastructure/storage/volumes/create" className={appHeroPrimaryActionClass}>
          <PlusIcon className="size-4" />
          {t("create")}
        </Link>
      }
    />

    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <ListingStatCard
        title={t("stats.total")}
        value={stats.total}
        icon={<HardDriveIcon />}
      />
      <ListingStatCard
        title={t("stats.attached")}
        value={stats.attached}
        icon={<LinkIcon />}
      />
      <ListingStatCard
        title={t("stats.available")}
        value={stats.available}
        icon={<CheckCircleIcon className="size-5" />}
      />
      <ListingStatCard
        title={t("stats.provisioned")}
        value={stats.provisionedGb}
        description="GB"
        icon={<DatabaseIcon />}
      />
    </div>

    {toolbar}

    {!hydrated ? (
      <p className="rounded-md border border-gray-200 p-8 text-sm text-muted-foreground dark:border-gray-800">
        Loading…
      </p>
    ) : filtered.length === 0 ? (
      <p className="rounded-md border border-dashed border-gray-300 p-12 text-center text-sm text-muted-foreground dark:border-gray-700">
        {t("table.empty")}
      </p>
    ) : (
      <ListingTableShell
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
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("table.volume")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("table.type")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("table.size")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("table.region")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("table.attachedTo")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("table.status")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("table.created")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {pageRows.map((vol) => {
                const typeLabel =
                  STORAGE_TYPES.find((s) => s.id === vol.storageTypeId)?.label ?? vol.storageTypeId;
                return (
                  <TableRow
                    key={vol.id}
                    className="cursor-pointer hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                    onClick={() => router.push(`/infrastructure/storage/volumes/${vol.id}`)}
                  >
                    <TableCell className={listingTableBodyCellClass}>
                      <ListingStackedCell
                        primary={vol.name}
                        secondary={shortResourceId(vol.id)}
                      />
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>{typeLabel}</TableCell>
                    <TableCell className={listingTableBodyCellClass}>{vol.sizeGb} GB</TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {formatStorageRegion(vol.regionId)}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {vol.serviceOwner ? (
                        t("table.managed")
                      ) : vol.attachment ? (
                        <Link
                          href={`/infrastructure/gpu-instances/${vol.attachment.instanceId}`}
                          className="text-brand-emphasis hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {vol.attachment.instanceName}
                        </Link>
                      ) : (
                        t("table.notAttached")
                      )}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      <VolumeStatusBadge status={vol.status} />
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {format.dateTime(new Date(vol.createdAt), {
                        dateStyle: "medium",
                      })}
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </ListingTableShell>
    )}
    </>
  );
}