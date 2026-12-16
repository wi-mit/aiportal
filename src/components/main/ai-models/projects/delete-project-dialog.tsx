"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { projectPrimaryLabel } from "./lib/display";
import type { NotebookProject } from "./mock/types";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface DeleteProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: NotebookProject;
  notebookCount: number;
  onConfirm: () => { ok: true } | { ok: false; reason: "in_use" | "not_found" };
}

export default function DeleteProjectDialog({
  open,
  onOpenChange,
  project,
  notebookCount,
  onConfirm,
}: DeleteProjectDialogProps) {
  const t = useTranslations("aiModels.projects.delete");
  const [confirmName, setConfirmName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const blocked = notebookCount > 0;
  const canSubmit = !blocked && confirmName.trim() === project.workspaceName;

  const handleDelete = () => {
    const result = onConfirm();
    if (!result.ok && result.reason === "in_use") {
      setError(t("errors.inUse"));
      return;
    }
    setConfirmName("");
    setError(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>
        <p className="text-muted-foreground-sm text-sm">
          {projectPrimaryLabel(project)} · <code className="text-xs">{project.workspaceName}</code>
        </p>
        {blocked ? (
          <p className="text-sm text-brand-magenta-600">{t("blocked", { count: notebookCount })}</p>
        ) : (
          <>
            <p className="text-muted-foreground-sm text-sm">{t("confirmHint")}</p>
            <Field>
              <FieldLabel>{t("typeName")}</FieldLabel>
              <Input value={confirmName} onChange={(e) => setConfirmName(e.target.value)} />
            </Field>
          </>
        )}
        {error ? <p className="text-sm text-brand-magenta-600">{error}</p> : null}
        <DialogFooter>
          <Button type="button" variant="brandOutline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="brand"
            disabled={!canSubmit}
            onClick={handleDelete}
          >
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}