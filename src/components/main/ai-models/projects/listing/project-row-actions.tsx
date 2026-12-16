"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { NotebookProject } from "../mock/types";

interface ProjectRowActionsProps {
  project: NotebookProject;
  notebookCount: number;
  onDelete: () => void;
}

export default function ProjectRowActions({
  project,
  notebookCount,
  onDelete,
}: ProjectRowActionsProps) {
  const t = useTranslations("aiModels.projects.listing.actions");
  const router = useRouter();

  return (
    <TableRowActionsMenu>
      <DropdownMenuItem onClick={() => router.push(`/ai-models/projects/${project.id}`)}>
        {t("viewDetails")}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => router.push(`/ai-models/notebooks?project=${project.id}`)}
      >
        {t("viewNotebooks")}
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => router.push(`/ai-models/projects/${project.id}/edit`)}>
        {t("edit")}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        disabled={notebookCount > 0}
        onClick={onDelete}
        className="text-brand-magenta-600"
      >
        {t("delete")}
      </DropdownMenuItem>
    </TableRowActionsMenu>
  );
}