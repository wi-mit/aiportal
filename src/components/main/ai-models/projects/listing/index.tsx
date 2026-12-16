"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import {
  appBrandOutlineButtonClass,
  appHeroPrimaryActionClass,
} from "@/components/common/app-button-classes";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Button } from "@/components/ui/button";
import {
  listingTableBodyCellClass,
  listingTableActionsHeaderClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/utils";
import { Link, useRouter } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useProjectsStore } from "../hooks/use-projects-store";
import { useNotebooksStore } from "../../notebooks/hooks/use-notebooks-store";
import { projectMatchesSearch, projectPrimaryLabel } from "../lib/display";
import DeleteProjectDialog from "../delete-project-dialog";
import type { NotebookProject } from "../mock/types";
import ProjectRowActions from "./project-row-actions";
import AiPageLoading from "../../shared/ai-page-loading";

export default function ProjectsListingPage() {
  const t = useTranslations("aiModels.projects.listing");
  const tToolbar = useTranslations("common.listing.toolbar");
  const format = useFormatter();
  const router = useRouter();
  const { projects, hydrated, refresh, registerProjectUsage, deleteProject } = useProjectsStore();
  const { notebooks } = useNotebooksStore();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 200);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<NotebookProject | null>(null);

  useEffect(() => {
    registerProjectUsage(
      notebooks.map((n) => n.projectId ?? n.form?.projectId).filter(Boolean) as string[],
    );
  }, [notebooks, registerProjectUsage]);

  const filtered = useMemo(() => {
    return projects.filter((p) => projectMatchesSearch(p, debouncedSearch));
  }, [projects, debouncedSearch]);

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total: totalFiltered } =
    useListingPagination(filtered, { resetDeps: [debouncedSearch] });

  const notebookCountByProject = useMemo(() => {
    const map = new Map<string, number>();
    for (const nb of notebooks) {
      const pid = nb.projectId ?? nb.form?.projectId;
      if (!pid) {
        continue;
      }
      map.set(pid, (map.get(pid) ?? 0) + 1);
    }
    return map;
  }, [notebooks]);

  const handleRefresh = () => {
    setRefreshing(true);
    refresh();
    window.setTimeout(() => setRefreshing(false), 400);
  };

  if (!hydrated) {
    return <AiPageLoading />;
  }

  const emptyAll = projects.length === 0;
  const emptySearch = !emptyAll && filtered.length === 0;

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.ai"), href: "/ai-models/overview" },
          { label: t("crumbs.projects") },
        ]}
        action={
          <Link href="/ai-models/projects/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />

      <ListingToolbarRoot>
        <ListingToolbarSearch
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
          clearSearchLabel={tToolbar("clearSearch")}
        />
        <ListingToolbarRefresh
          refreshLabel={tToolbar("refresh")}
          refreshHint={t("refreshHint")}
          onClick={handleRefresh}
          loading={refreshing}
          outlineButtonClassName={appBrandOutlineButtonClass}
        />
      </ListingToolbarRoot>

      {emptyAll || emptySearch ? (
        <div className="app-surface-card rounded-md border border-gray-200 px-6 py-16 text-center dark:border-gray-800">
          <h2 className="font-duco text-lg font-semibold">
            {emptySearch ? t("noMatchesTitle") : t("emptyTitle")}
          </h2>
          <p className="text-muted-foreground-sm mt-2 text-sm">
            {emptySearch ? t("noMatchesBody") : t("emptyBody")}
          </p>
          {emptySearch ? (
            <Button type="button" variant="brandOutline" className="mt-6" onClick={() => setSearch("")}>
              {tToolbar("clearSearch")}
            </Button>
          ) : (
            <Link href="/ai-models/projects/create" className={`mt-6 inline-flex ${appHeroPrimaryActionClass}`}>
              {t("create")}
            </Link>
          )}
        </div>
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
          <Table className="min-w-full">
            <ListingTableHeaderRow>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.workspace")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.description")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.notebooks")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.created")}
              </TableCell>
              <TableCell isHeader className={listingTableActionsHeaderClass}>
                {t("col.actions")}
              </TableCell>
            </ListingTableHeaderRow>
            <TableBody>
              {pageRows.map((project) => {
                const count = notebookCountByProject.get(project.id) ?? 0;
                const description = project.description?.trim();
                return (
                  <TableRow
                    key={project.id}
                    className="cursor-pointer transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                    onClick={() => router.push(`/ai-models/projects/${project.id}`)}
                  >
                    <TableCell className={listingTableBodyCellClass}>
                      <ListingStackedCell
                        primary={projectPrimaryLabel(project)}
                        secondary={project.workspaceName}
                        secondaryClassName="font-mono text-xs"
                      />
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {description ? (
                        <span className="line-clamp-2">{description}</span>
                      ) : (
                        <span className="text-muted-foreground-xs">—</span>
                      )}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>{count}</TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {format.dateTime(new Date(project.createdAt), { dateStyle: "medium" })}
                    </TableCell>
                    <TableCell
                      className={cn(listingTableBodyCellClass, "text-end")}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ProjectRowActions
                        project={project}
                        notebookCount={count}
                        onDelete={() => setDeleteTarget(project)}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ListingTableShell>
      )}

      {deleteTarget ? (
        <DeleteProjectDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) {
              setDeleteTarget(null);
            }
          }}
          project={deleteTarget}
          notebookCount={notebookCountByProject.get(deleteTarget.id) ?? 0}
          onConfirm={() => deleteProject(deleteTarget.id)}
        />
      ) : null}
    </>
  );
}