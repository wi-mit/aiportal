"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ListingStatCard from "@/components/common/listing/listing-stat-card";
import { Link, useRouter } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useStorageStore } from "../../hooks/use-storage-store";
import { computeSnapshotStats, filterSnapshots } from "../../lib/listing";
import { shortResourceId } from "../../lib/records";
import { Badge } from "@/components/ui/badge";
import { formatStorageRegion } from "../../lib/format";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";

export default function SnapshotsListingPage() {
  const t = useTranslations("storage.snapshots");
  const tCommon = useTranslations("common.listing.toolbar");
  const tCrumbs = useTranslations("storage.crumbs");
  const format = useFormatter();
  const router = useRouter();
  const { snapshots } = useStorageStore();
  const [search, setSearch] = useState("");

  const stats = useMemo(() => computeSnapshotStats(snapshots), [snapshots]);
  const filtered = useMemo(
    () => filterSnapshots(snapshots, search, "all", "all", "all"),
    [snapshots, search],
  );

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={tCrumbs("snapshots")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          { label: tCrumbs("snapshots") },
        ]}
        action={
          <Link href="/infrastructure/storage/snapshots/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <ListingStatCard title={t("stats.total")} value={stats.total} icon={<PlusIcon />} />
        <ListingStatCard title={t("stats.available")} value={stats.available} icon={<PlusIcon />} />
        <ListingStatCard title={t("stats.creating")} value={stats.creating} icon={<PlusIcon />} />
        <ListingStatCard
          title={t("stats.sourceCapacity")}
          value={stats.sourceCapacityGb}
          description="GB"
          icon={<PlusIcon />}
        />
      </div>
      <ListingToolbarRoot>
        <ListingToolbarSearch
          value={search}
          onChange={setSearch}
          placeholder="Search…"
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
                <TableCell>{t("table.snapshot")}</TableCell>
                <TableCell>{t("table.source")}</TableCell>
                <TableCell>{t("table.sourceSize")}</TableCell>
                <TableCell>{t("table.region")}</TableCell>
                <TableCell>{t("table.status")}</TableCell>
                <TableCell>{t("table.created")}</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((snap) => (
                <TableRow
                  key={snap.id}
                  className="cursor-pointer hover:bg-brand-50/40"
                  onClick={() => router.push(`/infrastructure/storage/snapshots/${snap.id}`)}
                >
                  <TableCell>
                    <span className="font-medium">{snap.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {shortResourceId(snap.id)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/infrastructure/storage/volumes/${snap.sourceVolumeId}`}
                      className="text-brand-emphasis hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {snap.sourceVolumeName}
                    </Link>
                  </TableCell>
                  <TableCell>{snap.sourceSizeGb} GB</TableCell>
                  <TableCell>{formatStorageRegion(snap.regionId)}</TableCell>
                  <TableCell>
                    <Badge variant="light" color={snap.status === "available" ? "success" : "info"} size="sm">
                      {snap.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {format.dateTime(new Date(snap.createdAt), { dateStyle: "medium" })}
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