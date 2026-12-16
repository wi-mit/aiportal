"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import {
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { PlusIcon, TrashBinIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { PlaygroundSettingsState, PlaygroundToolFunction } from "../mock/types";
import PlaygroundAddFunctionDialog from "./playground-add-function-dialog";

interface PlaygroundToolsTabProps {
  settings: PlaygroundSettingsState;
  onChange: (next: PlaygroundSettingsState) => void;
}

export default function PlaygroundToolsTab({ settings, onChange }: PlaygroundToolsTabProps) {
  const t = useTranslations("aiModels.playground.tools");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PlaygroundToolFunction | null>(null);

  function patchFunctions(functions: PlaygroundToolFunction[]) {
    onChange({ ...settings, functions });
  }

  function handleSave(fn: PlaygroundToolFunction) {
    const exists = settings.functions.some((f) => f.id === fn.id);
    if (exists) {
      patchFunctions(settings.functions.map((f) => (f.id === fn.id ? fn : f)));
    } else {
      patchFunctions([...settings.functions, fn]);
    }
    setEditing(null);
  }

  function openAdd() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(fn: PlaygroundToolFunction) {
    setEditing(fn);
    setDialogOpen(true);
  }

  function remove(id: string) {
    patchFunctions(settings.functions.filter((f) => f.id !== id));
  }

  return (
    <div className="space-y-4">
      <div>
        <FieldLabelWithHint label={t("heading")} hint={t("headingHint")} useFieldLabel={false} />
        <p className="mt-1 text-muted-foreground-xs">{t("description")}</p>
      </div>
      <Button type="button" className={cn(appPrimaryButtonClass, "w-full")} onClick={openAdd}>
        <PlusIcon className="size-4" />
        {t("addFunction")}
      </Button>
      {settings.functions.length === 0 ? (
        <div
          className={cn(
            "rounded-md border border-dashed border-gray-200 px-4 py-8 text-center dark:border-gray-700",
          )}
        >
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{t("emptyTitle")}</p>
          <p className="mt-1 text-muted-foreground-xs">{t("emptyBody")}</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {settings.functions.map((fn) => (
            <li
              key={fn.id}
              className="flex items-center justify-between gap-2 rounded-md border border-gray-200 px-3 py-2 dark:border-gray-800"
            >
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-start font-mono text-xs text-brand-emphasis hover:underline"
                onClick={() => openEdit(fn)}
              >
                {fn.name}()
              </button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className={appOutlineButtonClass}
                onClick={() => remove(fn.id)}
                aria-label={t("remove", { name: fn.name })}
              >
                <TrashBinIcon className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <PlaygroundAddFunctionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
        initial={editing}
      />
    </div>
  );
}