"use client";

import { appCompactOutlineButtonClass, appCompactPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CopyIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface DemoApiKeyCreatedDialogProps {
  secret: string | null;
  onClose: () => void;
}

export default function DemoApiKeyCreatedDialog({
  secret,
  onClose,
}: DemoApiKeyCreatedDialogProps) {
  const t = useTranslations("aiModels.shared.apiKeyPanel");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!secret) {
      return;
    }
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Dialog open={Boolean(secret)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("createdTitle")}</DialogTitle>
          <DialogDescription>{t("createdDescription")}</DialogDescription>
        </DialogHeader>
        <Input readOnly value={secret ?? ""} className="font-mono text-sm" />
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            className={appCompactOutlineButtonClass}
            onClick={() => void handleCopy()}
          >
            <CopyIcon className="size-4" />
            {copied ? t("copied") : t("copy")}
          </Button>
          <Button
            type="button"
            variant="brand"
            className={appCompactPrimaryButtonClass}
            onClick={onClose}
          >
            {t("done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}