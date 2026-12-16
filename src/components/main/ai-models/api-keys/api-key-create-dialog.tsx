"use client";

import {
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export interface ApiKeyCreateDialogResult {
  name: string;
  description: string;
  expiresAt: string | null;
}

interface ApiKeyCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (input: ApiKeyCreateDialogResult) => void;
}

function defaultExpiryDate(): string {
  const d = new Date(Date.now() + 90 * 86400000);
  return d.toISOString().slice(0, 10);
}

export default function ApiKeyCreateDialog({
  open,
  onOpenChange,
  onCreate,
}: ApiKeyCreateDialogProps) {
  const t = useTranslations("aiModels.apiKeys");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [expiryEnabled, setExpiryEnabled] = useState(false);
  const [expiryDate, setExpiryDate] = useState(defaultExpiryDate);

  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setExpiryEnabled(false);
      setExpiryDate(defaultExpiryDate());
    }
  }, [open]);

  function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    const expiresAt = expiryEnabled
      ? new Date(`${expiryDate}T23:59:59.000Z`).toISOString()
      : null;
    onCreate({
      name: trimmed,
      description: description.trim(),
      expiresAt,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("createTitle")}</DialogTitle>
          <DialogDescription className="text-start">{t("createSubtitle")}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="space-y-1.5">
            <FieldLabelWithHint
              htmlFor="api-key-name"
              label={t("name")}
              hint={t("nameHint")}
              required
            />
            <Input
              id="api-key-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("namePlaceholder")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="api-key-description">{t("descriptionLabel")}</Label>
            <Textarea
              id="api-key-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder={t("descriptionPlaceholder")}
            />
          </div>
          <div className="space-y-2 rounded-md border border-gray-200 px-3 py-3 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-800 dark:text-white/90">{t("expirySection")}</p>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="api-key-expiry-enabled" className="mb-0">
                {t("expiryEnabled")}
              </Label>
              <Switch
                id="api-key-expiry-enabled"
                checked={expiryEnabled}
                onCheckedChange={setExpiryEnabled}
              />
            </div>
            {expiryEnabled ? (
              <div className="space-y-1.5">
                <Label htmlFor="api-key-expiry-date">{t("expiryDate")}</Label>
                <Input
                  id="api-key-expiry-date"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>
            ) : (
              <FieldDescription>{t("expiryNever")}</FieldDescription>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className={appOutlineButtonClass}
            onClick={() => onOpenChange(false)}
          >
            {t("close")}
          </Button>
          <Button
            type="button"
            className={appPrimaryButtonClass}
            disabled={!name.trim()}
            onClick={handleCreate}
          >
            {t("create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}