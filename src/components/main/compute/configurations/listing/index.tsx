"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { Link } from "@/i18n/navigation";
import { PlusIcon, VerticalDotsIcon } from "@/icons";
import { useTranslations } from "next-intl";
import {
  formatGpuConfig,
  getComputeShape,
} from "../../catalog/compute-shapes";
import { getCompartmentLabel } from "../../lib/compartments";
import { useComputeStore } from "../../hooks/use-compute-store";

export default function ComputeConfigurationsListing() {
  const t = useTranslations("compute.configurations");
  const tCap = useTranslations("compute.capacityType");
  const { configurations, hydrated, deleteConfiguration, duplicateConfiguration } =
    useComputeStore();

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
        action={
          <Link href="/compute/configurations/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />

      <div className="app-surface-card overflow-x-auto rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell isHeader>Configuration Name</TableCell>
              <TableCell isHeader>Shape</TableCell>
              <TableCell isHeader>GPU Configuration</TableCell>
              <TableCell isHeader>Compartment</TableCell>
              <TableCell isHeader>Capacity Type</TableCell>
              <TableCell isHeader>Last Updated</TableCell>
              <TableCell isHeader className="text-end">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {configurations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground-sm">
                  No instance configurations saved yet.
                </TableCell>
              </TableRow>
            ) : (
              configurations.map((cfg) => {
                const shape = getComputeShape(cfg.savedForm.shapeId);
                return (
                  <TableRow key={cfg.id}>
                    <TableCell className="font-medium">{cfg.name}</TableCell>
                    <TableCell>{shape?.displayName ?? cfg.savedForm.shapeId}</TableCell>
                    <TableCell>{shape ? formatGpuConfig(shape) : "—"}</TableCell>
                    <TableCell>{getCompartmentLabel(cfg.compartmentId)}</TableCell>
                    <TableCell>{tCap(cfg.savedForm.capacityType)}</TableCell>
                    <TableCell className="text-muted-foreground-sm">
                      {new Date(cfg.updatedAt).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" size="icon-sm" aria-label="Actions">
                              <VerticalDotsIcon className="size-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            render={<Link href={`/compute/configurations/${cfg.id}`} />}
                          >
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            render={
                              <Link href={`/compute/instances/create?configId=${cfg.id}`} />
                            }
                          >
                            {t("fromConfig")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            render={<Link href={`/compute/configurations/${cfg.id}/edit`} />}
                          >
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              const name = `${cfg.name} (copy)`;
                              duplicateConfiguration(cfg.id, name);
                            }}
                          >
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-brand-magenta-600"
                            onClick={() => {
                              if (window.confirm(`Delete configuration "${cfg.name}"?`)) {
                                deleteConfiguration(cfg.id);
                              }
                            }}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}