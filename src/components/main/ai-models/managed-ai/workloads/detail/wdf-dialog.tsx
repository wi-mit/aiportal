"use client";

import {
  appBrandOutlineButtonClass,
  appCompactPrimaryButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useManagedAiStore } from "../../hooks/use-managed-ai-store";
import type { ManagedAiWorkload } from "../../lib/types";
import { buildWdfLocked, parseWdfTags, validateWdfEditable } from "../../lib/wdf";

interface WdfDialogProps {
  workload: ManagedAiWorkload;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function WdfDialog({ workload, open, onOpenChange }: WdfDialogProps) {
  const t = useTranslations("aiModels.managedAi.wdf");
  const { saveWdf, getRepository } = useManagedAiStore();
  const repository = getRepository(workload.repositoryId);
  const [draft, setDraft] = useState(workload.wdfEditable);
  const [editing, setEditing] = useState(false);
  const [committed, setCommitted] = useState<{ sha: string; branch: string } | null>(null);

  const error = validateWdfEditable(draft);
  const tags = parseWdfTags(draft);

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft(workload.wdfEditable);
      setCommitted(null);
      setEditing(false);
    }
    onOpenChange(next);
  }

  function onSave() {
    if (error) {
      return;
    }
    setCommitted(saveWdf(workload.id, draft));
    setEditing(false);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className={cn(
          "flex w-full max-w-[min(100vw,56rem)] flex-col gap-0 p-0 sm:w-[min(92vw,56rem)]",
        )}
      >
        <SheetHeader className="sticky top-0 z-9 border-b border-gray-200 bg-white px-6 pb-4 pt-6 text-start dark:border-gray-800 dark:bg-gray-900">
          <SheetTitle>{t("editTitle")}</SheetTitle>
          <SheetDescription>
            {t("description", { branch: repository?.branch ?? "main" })}
          </SheetDescription>
        </SheetHeader>

        <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t("lockedTitle")}</p>
            <pre className="overflow-x-auto rounded-md border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600 dark:border-gray-800 dark:bg-white/3 dark:text-gray-400">
              {buildWdfLocked(workload)}
            </pre>
            <p className="text-muted-foreground-xs">{t("lockedHint")}</p>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground">{t("editableTitle")}</p>
              {!editing ? (
                <Button
                  type="button"
                  className={appCompactPrimaryButtonClass}
                  onClick={() => {
                    setEditing(true);
                    setCommitted(null);
                  }}
                >
                  {t("edit")}
                </Button>
              ) : null}
            </div>
            {editing ? (
              <Textarea
                value={draft}
                spellCheck={false}
                rows={18}
                className="min-h-[min(50vh,28rem)] font-mono text-xs"
                aria-invalid={Boolean(error)}
                onChange={(event) => setDraft(event.target.value)}
              />
            ) : (
              <pre className="max-h-[min(50vh,28rem)] overflow-auto rounded-md border border-gray-200 bg-white p-3 text-xs text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-white/90">
                {workload.wdfEditable}
              </pre>
            )}
            {editing && error ? (
              <p className="text-xs text-brand-magenta-500">{t(`validation.${error}`)}</p>
            ) : (
              <p className="text-muted-foreground-xs">{t("editableHint")}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t("tagsTitle")}</span>
            {tags.length === 0 ? (
              <span className="text-muted-foreground-xs">{t("noTags")}</span>
            ) : (
              tags.map((tag) => (
                <Badge key={tag.key} variant="light" color="gray" size="sm">
                  {tag.key}={tag.value}
                </Badge>
              ))
            )}
          </div>

          {committed ? (
            <Alert variant="success">
              <AlertDescription>
                {t("committed", { sha: committed.sha, branch: committed.branch })}
              </AlertDescription>
            </Alert>
          ) : null}
        </div>

        <SheetFooter className="sticky bottom-0 border-t border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
          {editing ? (
            <>
              <Button
                type="button"
                className={appBrandOutlineButtonClass}
                onClick={() => {
                  setDraft(workload.wdfEditable);
                  setEditing(false);
                }}
              >
                {t("cancelEdit")}
              </Button>
              <Button
                type="button"
                className={appPrimaryButtonClass}
                disabled={Boolean(error) || draft === workload.wdfEditable}
                onClick={onSave}
              >
                {t("save")}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              className={appBrandOutlineButtonClass}
              onClick={() => handleOpenChange(false)}
            >
              {t("close")}
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}