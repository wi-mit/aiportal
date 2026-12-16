"use client";

import {
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { PlaygroundToolFunction } from "../mock/types";
import {
  PLAYGROUND_FUNCTION_EXAMPLE_IDS,
  PLAYGROUND_FUNCTION_EXAMPLES,
  parsePlaygroundFunctionName,
  type PlaygroundFunctionExampleId,
} from "./lib/playground-function-examples";

interface PlaygroundAddFunctionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (fn: PlaygroundToolFunction) => void;
  initial?: PlaygroundToolFunction | null;
}

export default function PlaygroundAddFunctionDialog({
  open,
  onOpenChange,
  onSave,
  initial,
}: PlaygroundAddFunctionDialogProps) {
  const t = useTranslations("aiModels.playground.tools.addDialog");
  const [definitionJson, setDefinitionJson] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDefinitionJson(initial?.definitionJson ?? "");
      setError(null);
    }
  }, [open, initial]);

  function applyExample(id: PlaygroundFunctionExampleId) {
    setDefinitionJson(PLAYGROUND_FUNCTION_EXAMPLES[id]);
    setError(null);
  }

  function handleSave() {
    const trimmed = definitionJson.trim();
    if (!trimmed) {
      setError(t("errorEmpty"));
      return;
    }
    const name = parsePlaygroundFunctionName(trimmed);
    if (!name) {
      setError(t("errorInvalid"));
      return;
    }
    onSave({
      id: initial?.id ?? crypto.randomUUID(),
      definitionJson: trimmed,
      name,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{initial ? t("editTitle") : t("title")}</DialogTitle>
          <DialogDescription className="text-start">{t("description")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="function-definition">{t("definitionLabel")}</Label>
            <Select
              onValueChange={(v) => {
                if (v && PLAYGROUND_FUNCTION_EXAMPLE_IDS.includes(v as PlaygroundFunctionExampleId)) {
                  applyExample(v as PlaygroundFunctionExampleId);
                }
              }}
            >
              <SelectTrigger className="h-8 w-auto min-w-[8rem] text-xs">
                <SelectValue placeholder={t("examples")} />
              </SelectTrigger>
              <SelectContent>
                {PLAYGROUND_FUNCTION_EXAMPLE_IDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {t(`example_${id}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Textarea
            id="function-definition"
            value={definitionJson}
            onChange={(e) => {
              setDefinitionJson(e.target.value);
              setError(null);
            }}
            rows={12}
            placeholder={t("definitionPlaceholder")}
            className="font-mono text-xs"
          />
          {error ? <p className="text-xs text-brand-magenta-600 dark:text-brand-magenta-400">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className={appOutlineButtonClass}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button type="button" className={appPrimaryButtonClass} onClick={handleSave}>
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}