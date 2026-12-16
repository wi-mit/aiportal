"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  CLOUD_PROVIDERS,
  CREDENTIAL_TYPES,
  type CloudProvider,
  type ProviderCredential,
} from "./data";

type ProviderCredentialDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: ProviderCredential | null;
  onSave: (credential: ProviderCredential) => void;
};

const inputClassName =
  "mt-2 h-10 rounded-md border-gray-200 bg-gray-50 shadow-none focus:bg-white dark:bg-gray-900";

export default function ProviderCredentialDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: ProviderCredentialDialogProps) {
  const t = useTranslations("system.kubernetes.form");
  const editing = Boolean(initial);
  const [name, setName] = useState("");
  const [provider, setProvider] = useState<CloudProvider>("aws");
  const [credentialType, setCredentialType] = useState<string>(CREDENTIAL_TYPES[0]);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setProvider(initial?.provider ?? "aws");
    setCredentialType(initial?.credentialType ?? CREDENTIAL_TYPES[0]);
    setAttempted(false);
  }, [open, initial]);

  const submit = () => {
    setAttempted(true);
    if (!name.trim()) return;
    onSave({
      id: initial?.id ?? `cred-${crypto.randomUUID()}`,
      name: name.trim(),
      provider,
      credentialType,
      createdAt: initial?.createdAt ?? new Date(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90dvh,32rem)] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <div className="shrink-0 px-6 pt-6 pb-2 pe-12">
          <DialogTitle className="text-lg font-semibold text-gray-900">
            {editing ? t("credentialEditTitle") : t("credentialTitle")}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-gray-500">
            {t("credentialDescription")}
          </DialogDescription>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-2">
          <Field>
            <FieldLabel>
              {t("name")}
              <span className="text-brand-magenta-500">*</span>
            </FieldLabel>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={attempted && !name.trim() ? true : undefined}
              className={inputClassName}
            />
          </Field>
          <Field>
            <FieldLabel>{t("provider")}</FieldLabel>
            <Select
              value={provider}
              onValueChange={(value) =>
                value && setProvider(value as CloudProvider)
              }
            >
              <SelectTrigger className={cn(inputClassName, "w-full")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CLOUD_PROVIDERS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`providers.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("credentialType")}</FieldLabel>
            <Select
              value={credentialType}
              onValueChange={(value) => value && setCredentialType(value)}
            >
              <SelectTrigger className={cn(inputClassName, "w-full")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CREDENTIAL_TYPES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <div className="flex shrink-0 justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            className={cn(appOutlineButtonClass, "min-w-24")}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button type="button" className="min-w-24 text-white" onClick={submit}>
            {editing ? t("save") : t("create")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
