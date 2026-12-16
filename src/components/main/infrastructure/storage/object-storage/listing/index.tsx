"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ListingStatCard from "@/components/common/listing/listing-stat-card";
import { Link, useRouter } from "@/i18n/navigation";
import { HardDriveIcon, PlusIcon } from "@/icons";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useStorageStore } from "../../hooks/use-storage-store";
import { filterBuckets, formatBytes } from "../../lib/listing";
import { formatStorageRegion } from "../../lib/format";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";

export default function ObjectStorageListingPage() {
  const t = useTranslations("storage.objectStorage");
  const tCommon = useTranslations("common.listing.toolbar");
  const tCrumbs = useTranslations("storage.crumbs");
  const format = useFormatter();
  const router = useRouter();
  const { buckets } = useStorageStore();
  const [search, setSearch] = useState("");

  const stats = useMemo(() => {
    const regions = new Set(buckets.map((b) => b.regionId));
    return {
      buckets: buckets.length,
      objects: buckets.reduce((s, b) => s + b.objectCount, 0),
      stored: buckets.reduce((s, b) => s + b.storedBytes, 0),
      regions: regions.size,
    };
  }, [buckets]);

  const filtered = useMemo(() => filterBuckets(buckets, search, "all"), [buckets, search]);

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={tCrumbs("objectStorage")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          { label: tCrumbs("objectStorage") },
        ]}
        action={
          <Link
            href="/infrastructure/storage/object-storage/create"
            className={appHeroPrimaryActionClass}
          >
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <ListingStatCard title={t("stats.buckets")} value={stats.buckets} icon={<HardDriveIcon />} />
        <ListingStatCard title={t("stats.objects")} value={stats.objects} icon={<HardDriveIcon />} />
        <ListingStatCard
          title={t("stats.stored")}
          value={Math.round(stats.stored / (1024 * 1024)) || 0}
          description="MB"
          icon={<HardDriveIcon />}
        />
        <ListingStatCard title={t("stats.regions")} value={stats.regions} icon={<HardDriveIcon />} />
      </div>
      <ListingToolbarRoot>
        <ListingToolbarSearch
          value={search}
          onChange={setSearch}
          placeholder="Search buckets…"
          clearSearchLabel={tCommon("clearSearch")}
        />
      </ListingToolbarRoot>
      <ListingTableShell>
        {filtered.length === 0 ? (
          <p className="p-8 text-sm text-muted-foreground">{t("table.empty")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableCell>{t("table.name")}</TableCell>
                <TableCell>{t("table.region")}</TableCell>
                <TableCell>{t("table.access")}</TableCell>
                <TableCell>{t("table.objects")}</TableCell>
                <TableCell>{t("table.size")}</TableCell>
                <TableCell>{t("table.created")}</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((b) => (
                <TableRow
                  key={b.id}
                  className="cursor-pointer hover:bg-brand-50/40"
                  onClick={() =>
                    router.push(`/infrastructure/storage/object-storage/${b.id}`)
                  }
                >
                  <TableCell className="font-medium">{b.name}</TableCell>
                  <TableCell>{formatStorageRegion(b.regionId)}</TableCell>
                  <TableCell>{t("accessPrivate")}</TableCell>
                  <TableCell>{b.objectCount}</TableCell>
                  <TableCell>{formatBytes(b.storedBytes)}</TableCell>
                  <TableCell>
                    {format.dateTime(new Date(b.createdAt), { dateStyle: "medium" })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </ListingTableShell>
    </>
  );
}