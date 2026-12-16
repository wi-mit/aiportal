"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import KeyValueRowList from "@/components/common/key-value-row-list";
import { appBrandOutlineButtonClass, appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
  listingTableSectionClass,
} from "@/components/common/listing/listing-classes";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { useMemo, useState } from "react";
import { useNotebooksStore } from "../../notebooks/hooks/use-notebooks-store";
import { formatEnvironmentName, formatComputeSummary } from "../../notebooks/lib/format";
import NotebookStatusBadge from "../../notebooks/shared/notebook-status-badge";
import DeleteProjectDialog from "../delete-project-dialog";
import { useProjectsStore } from "../hooks/use-projects-store";
import { recordToRows } from "../lib/metadata";
import { projectPrimaryLabel } from "../lib/display";

interface ProjectDetailsPageProps {
  projectId: string;
}

export default function ProjectDetailsPage({ projectId }: ProjectDetailsPageProps) {
  const t = useTranslations("aiModels.projects.details");
  const format = useFormatter();
  const router = useRouter();
  const { getProject, deleteProject } = useProjectsStore();
  const { notebooks } = useNotebooksStore();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const project = getProject(projectId);
  if (!project) {
    notFound();
  }

  const related = notebooks.filter((n) => (n.projectId ?? n.form?.projectId) === projectId);

  const summaryRows = useMemo(
    () => [
      { label: t("fields.workspaceId"), value: project.workspaceId },
      { label: t("fields.technicalName"), value: project.workspaceName },
      { label: t("fields.displayName"), value: projectPrimaryLabel(project) },
      {
        label: t("fields.description"),
        value: project.description?.trim() || t("none"),
      },
      { label: t("fields.organization"), value: project.organizationId },
      {
        label: t("fields.created"),
        value: format.dateTime(new Date(project.createdAt), { dateStyle: "medium", timeStyle: "short" }),
      },
      {
        label: t("fields.updated"),
        value: format.dateTime(new Date(project.updatedAt), { dateStyle: "medium", timeStyle: "short" }),
      },
    ],
    [format, project, t],
  );

  const labelRows = recordToRows(project.labels);
  const annotationRows = recordToRows(project.annotations);

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={projectPrimaryLabel(project)}
        title={projectPrimaryLabel(project)}
        subtitle={project.workspaceName}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.projects"), href: "/ai-models/projects" },
          { label: projectPrimaryLabel(project) },
        ]}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/ai-models/projects/${project.id}/edit`}
              className={appBrandOutlineButtonClass}
            >
              {t("edit")}
            </Link>
            <Button type="button" variant="brandOutline" onClick={() => setDeleteOpen(true)}>
              {t("delete")}
            </Button>
          </div>
        }
      />

      <ComponentCard title={t("overviewTitle")} className="mb-4">
        <KeyValueRowList rows={summaryRows} />
      </ComponentCard>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <ComponentCard title={t("labelsTitle")} className="mb-0">
          {labelRows.length === 0 ? (
            <p className="text-muted-foreground-sm text-sm">{t("noLabels")}</p>
          ) : (
            <KeyValueRowList rows={labelRows.map((r) => ({ label: r.key, value: r.value }))} />
          )}
        </ComponentCard>
        <ComponentCard title={t("annotationsTitle")} className="mb-0">
          {annotationRows.length === 0 ? (
            <p className="text-muted-foreground-sm text-sm">{t("noAnnotations")}</p>
          ) : (
            <KeyValueRowList rows={annotationRows.map((r) => ({ label: r.key, value: r.value }))} />
          )}
        </ComponentCard>
      </div>

      <ComponentCard title={t("notebooksTitle")} className="mb-4">
        <div className="mb-4 flex flex-wrap gap-2">
          <Link
            href={`/ai-models/notebooks/create?projectId=${project.id}`}
            className={appHeroPrimaryActionClass}
          >
            {t("createNotebook")}
          </Link>
        </div>
        {related.length === 0 ? (
          <p className="text-muted-foreground-sm text-sm">{t("noNotebooks")}</p>
        ) : (
          <div className={listingTableSectionClass}>
            <Table className="min-w-full">
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-white/5">
                  <TableCell isHeader className={listingTableHeaderCellClass}>
                    {t("table.notebook")}
                  </TableCell>
                  <TableCell isHeader className={listingTableHeaderCellClass}>
                    {t("table.environment")}
                  </TableCell>
                  <TableCell isHeader className={listingTableHeaderCellClass}>
                    {t("table.compute")}
                  </TableCell>
                  <TableCell isHeader className={listingTableHeaderCellClass}>
                    {t("table.status")}
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {related.map((nb) => (
                  <TableRow
                    key={nb.id}
                    className="cursor-pointer hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                    onClick={() => router.push(`/ai-models/notebooks/${nb.id}`)}
                  >
                    <TableCell className={listingTableBodyCellClass}>
                      <span className={listingTableEmphasisClass}>{nb.technicalName}</span>
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {formatEnvironmentName(nb)}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {formatComputeSummary(nb)}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      <NotebookStatusBadge status={nb.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </ComponentCard>

      <DeleteProjectDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        project={project}
        notebookCount={related.length}
        onConfirm={() => {
          const result = deleteProject(project.id);
          if (result.ok) {
            router.push("/ai-models/projects");
          }
          return result;
        }}
      />
    </>
  );
}