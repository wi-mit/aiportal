"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { CheckIcon, CopyIcon, InfoIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";

export interface ApiKeySecretReveal {
  secret: string;
  notes?: string;
}

interface ApiKeyCreatedDialogProps {
  reveal: ApiKeySecretReveal | null;
  onClose: () => void;
}

export default function ApiKeyCreatedDialog({
  reveal,
  onClose,
}: ApiKeyCreatedDialogProps) {
  const t = useTranslations("aiModels.apiKeys");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!reveal?.secret) return;
    try {
      await navigator.clipboard.writeText(reveal.secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      setCopied(false);
      onClose();
    }
  }

  const notes = reveal?.notes?.trim();

  return (
    <Dialog open={Boolean(reveal)} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-gray-200 px-6 py-5 text-start dark:border-gray-800">
          <DialogTitle className="text-xl">{t("successTitle")}</DialogTitle>
          <DialogDescription className="text-muted-foreground-sm">
            {t("successSubtitle")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 px-6 py-5">
          <Alert variant="warning">
            <InfoIcon />
            <AlertTitle>{t("successAlertTitle")}</AlertTitle>
            <AlertDescription>{t("successWarning")}</AlertDescription>
          </Alert>

          <Field>
            <FieldLabel>{t("secretLabel")}</FieldLabel>
            <InputGroup className="h-auto min-h-11 overflow-hidden font-mono text-xs sm:text-sm">
              <InputGroupInput
                readOnly
                value={reveal?.secret ?? ""}
                className="break-all py-2.5 text-gray-800 dark:text-gray-100"
                aria-label={t("secretLabel")}
              />
              <InputGroupAddon
                align="inline-end"
                className="self-stretch border-s border-gray-200 p-0 dark:border-gray-800"
              >
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className={cn(
                    "flex h-full min-h-11 cursor-pointer items-center gap-1.5 rounded-e-md px-3.5 text-sm font-medium transition-colors focus:outline-hidden",
                    copied
                      ? "text-brand-cyan-600 dark:text-brand-cyan-400"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-white",
                  )}
                >
                  {copied ? (
                    <>
                      <CheckIcon className="size-4 text-brand-cyan-500" />
                      {t("copied")}
                    </>
                  ) : (
                    <>
                      <CopyIcon className="size-4 text-muted-foreground" />
                      {t("copySecret")}
                    </>
                  )}
                </button>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>{t("secretHint")}</FieldDescription>
          </Field>

          {notes ? (
            <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/40">
              <p className="text-xs font-medium text-muted-foreground">
                {t("notesSavedLabel")}
              </p>
              <p className="mt-1 text-sm whitespace-pre-wrap text-gray-800 dark:text-gray-200">
                {notes}
              </p>
            </div>
          ) : null}
        </div>

        <DialogFooter className="border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <Button type="button" className="w-full sm:w-auto" onClick={onClose}>
            {t("successDone")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}