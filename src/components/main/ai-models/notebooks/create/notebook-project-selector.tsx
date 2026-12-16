"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProjectsStore } from "@/components/main/ai-models/projects/hooks/use-projects-store";
import { projectPrimaryLabel } from "@/components/main/ai-models/projects/lib/display";
import { PlusIcon } from "@/icons";
import { cn } from "@/utils";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import type { NotebookFormValues } from "../lib/schema";

const CREATE_WORKSPACE_VALUE = "__create_workspace__";

export default function NotebookProjectSelector() {
  const t = useTranslations("aiModels.notebooks.wizard.basic");
  const router = useRouter();
  const { projects, getProject } = useProjectsStore();
  const { watch, setValue, formState } = useFormContext<NotebookFormValues>();
  const projectId = watch("projectId");

  const applyProject = (id: string) => {
    setValue("projectId", id, { shouldValidate: true });
    const selected = getProject(id);
    if (selected) {
      setValue("regionId", selected.regionId, { shouldValidate: true });
    }
  };

  return (
    <div className="space-y-2">
      <Select
        items={[
          ...projects.map((p) => ({ value: p.id, label: projectPrimaryLabel(p) })),
          { value: CREATE_WORKSPACE_VALUE, label: t("createWorkspace") },
        ]}
        value={projectId}
        onValueChange={(value) => {
          if (!value) {
            return;
          }
          if (value === CREATE_WORKSPACE_VALUE) {
            router.push("/ai-models/projects/create?returnTo=/ai-models/notebooks/create");
            return;
          }
          applyProject(value);
        }}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder={t("workspacePlaceholder")} />
        </SelectTrigger>
        <SelectContent className="min-w-(--anchor-width)">
          {projects.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {projectPrimaryLabel(p)}
            </SelectItem>
          ))}
          <SelectSeparator />
          <SelectItem
            value={CREATE_WORKSPACE_VALUE}
            className={cn(
              "text-brand-emphasis",
              "hover:text-brand-emphasis focus:text-brand-emphasis data-highlighted:text-brand-emphasis",
              "dark:hover:text-brand-400 dark:focus:text-brand-400 dark:data-highlighted:text-brand-400",
            )}
          >
            <PlusIcon className="size-4" />
            {t("createWorkspace")}
          </SelectItem>
        </SelectContent>
      </Select>
      {formState.errors.projectId ? (
        <p className="text-sm text-brand-magenta-600">{formState.errors.projectId.message}</p>
      ) : null}
    </div>
  );
}