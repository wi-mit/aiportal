"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  formatGpuConfig,
  getComputeShape,
} from "../../catalog/compute-shapes";
import { getCompartmentLabel } from "../../lib/compartments";
import { useComputeStore } from "../../hooks/use-compute-store";
import ComputeStatusBadge, { computeStatusTranslationKey } from "../../shared/compute-status-badge";

export default function ComputeMaintenanceListing() {
  const t = useTranslations("compute.maintenance");
  const tStatus = useTranslations("compute.status");
  const { instances, hydrated } = useComputeStore();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 200);

  const rows = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const eligible = instances.filter(
      (i) =>
        i.lifecycleStatus !== "PROVISIONING" &&
        i.lifecycleStatus !== "DELETING" &&
        i.lifecycleStatus !== "FAILED",
    );
    if (!q) {
      return eligible;
    }
    return eligible.filter(
      (i) =>
        i.form.instanceName.toLowerCase().includes(q) ||
        i.id.toLowerCase().includes(q),
    );
  }, [debouncedSearch, instances]);

  if (!hydrated) {
    return null;
  }

  return (
    <div className="space-y-6">
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Compute", href: "/compute/instances" },
          { label: t("title") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <div className="app-surface-card rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <Input
          className="mb-4 max-w-md"
          placeholder="Search by instance name or ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableCell isHeader>Instance</TableCell>
                <TableCell isHeader>Shape</TableCell>
                <TableCell isHeader>Compartment</TableCell>
                <TableCell isHeader>Status</TableCell>
                <TableCell isHeader>Last Updated</TableCell>
                <TableCell isHeader className="text-end">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground-sm">
                    No instances available for maintenance.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => {
                  const shape = getComputeShape(row.form.shapeId);
                  const statusKey = computeStatusTranslationKey(row.lifecycleStatus);
                  return (
                    <TableRow key={row.id}>
                      <TableCell>
                        <div className="font-medium">{row.form.instanceName}</div>
                        <div className="text-muted-foreground-xs">{row.id}</div>
                      </TableCell>
                      <TableCell>
                        <div>{shape?.displayName ?? row.form.shapeId}</div>
                        {shape ? (
                          <div className="text-muted-foreground-xs">
                            {formatGpuConfig(shape)}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>{getCompartmentLabel(row.form.compartmentId)}</TableCell>
                      <TableCell>
                        <ComputeStatusBadge
                          status={row.lifecycleStatus}
                          label={tStatus(statusKey)}
                        />
                      </TableCell>
                      <TableCell className="text-muted-foreground-sm">
                        {new Date(row.updatedAt).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-end">
                        <Link
                          href={`/compute/maintenance/${row.id}`}
                          className={appBrandOutlineButtonClass}
                        >
                          {t("manage")}
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}