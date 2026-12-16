"use client";

import { Badge } from "@/components/ui/badge";
import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HorizontalDotsIcon, PlusIcon, RegenerateIcon } from "@/icons";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import SectionCard from "@/components/common/section-card";
import { configurationNestedCrumbs } from "@/components/operations/operations-crumbs";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  SortButton,
  nextSort,
  sortRows,
  type SortState,
} from "../system/table-controls";
import AddControllerSheet from "./add-controller-sheet";
import type { Controller } from "./data";

type SortKey = "name" | "gateway" | "commonTenant" | "fabrics" | "status";

function compareControllers(a: Controller, b: Controller, key: SortKey): number {
  switch (key) {
    case "name":
      return a.name.localeCompare(b.name);
    case "gateway":
      return a.gateway.localeCompare(b.gateway);
    case "commonTenant":
      return a.commonTenant.localeCompare(b.commonTenant);
    case "fabrics":
      return a.fabrics - b.fabrics;
    case "status":
      return a.status.localeCompare(b.status);
  }
}

export default function CiscoHyperfabricScreen() {
  const t = useTranslations("ciscoHyperfabric");
  const tCommon = useTranslations("operations.common");
  const [controllers, setControllers] = useState<Controller[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState<SortKey>>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = controllers.filter((controller) =>
      term ? controller.name.toLowerCase().includes(term) : true,
    );
    return sortRows(filtered, sort, compareControllers);
  }, [controllers, query, sort]);

  const columns: { key: SortKey; label: string }[] = [
    { key: "name", label: t("columns.name") },
    { key: "gateway", label: t("columns.gateway") },
    { key: "commonTenant", label: t("columns.commonTenant") },
    { key: "fabrics", label: t("columns.fabrics") },
    { key: "status", label: t("columns.status") },
  ];

  const hasControllers = controllers.length > 0;

  return (
    <OperationsPageShell>
        <OperationsPageHero
          title={t("title")}
          subtitle={t("subtitle")}
          crumbs={configurationNestedCrumbs(
            tCommon("crumbs.home"),
            tCommon("crumbs.configuration"),
            tCommon("crumbs.integrations"),
            t("title"),
          )}
          action={
            <Button type="button" className="gap-2" onClick={() => setCreateOpen(true)}>
              <PlusIcon className="size-4" />
              {t("addController")}
            </Button>
          }
        />

        <div className="flex flex-wrap items-center gap-3">
          <Input
            value={query}
            placeholder={t("search")}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full max-w-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            className={appCompactOutlineButtonClass}
            aria-label={t("refresh")}
            onClick={() => {
              setQuery("");
              setSort(null);
            }}
          >
            <RegenerateIcon className="size-4" />
          </Button>
        </div>

        <SectionCard title={t("title")} className="mt-4">
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column.key} isHeader className="border-b border-gray-200 px-5 py-3 text-start">
                    <SortButton
                      label={column.label}
                      direction={sort?.key === column.key ? sort.direction : null}
                      onClick={() => setSort((current) => nextSort(current, column.key))}
                    />
                  </TableCell>
                ))}
                <TableCell isHeader className="border-b border-gray-200 px-5 py-3 text-start text-xs font-semibold text-gray-500">
                  {t("columns.actions")}
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((controller) => (
                <TableRow key={controller.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
                  <TableCell className="px-5 py-4 text-sm font-semibold text-gray-800">{controller.name}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-gray-600">{controller.gateway || t("empty.dash")}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-gray-600">{controller.commonTenant || t("empty.dash")}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-gray-600">{controller.fabrics}</TableCell>
                  <TableCell className="px-5 py-4">
                    <Badge variant="light" color="gray" size="sm">
                      {t(`status.${controller.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t("rowActions", { name: controller.name })}
                      className="text-gray-500 hover:text-gray-800"
                    >
                      <HorizontalDotsIcon className="size-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!hasControllers ? (
                <TableRow>
                  <TableCell colSpan={6} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">{t("empty.title")}</p>
                      <p className="max-w-md text-sm text-gray-500">{t("empty.hint")}</p>
                      <Button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="mt-4 gap-2"
                      >
                        <PlusIcon className="size-4" />
                        {t("addController")}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : null}
              {hasControllers && rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-gray-500">
                    {t("noMatches")}
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
          </div>
        </SectionCard>

      <AddControllerSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(controller) => setControllers((current) => [...current, controller])}
      />
    </OperationsPageShell>
  );
}
