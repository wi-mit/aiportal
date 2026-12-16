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
  CLUSTER_AKS,
  CLUSTER_TYPES,
  type K8sVersion,
} from "./data";

type K8sVersionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: K8sVersion | null;
  onSave: (version: K8sVersion) => void;
};

const inputClassName =
  "mt-2 h-10 rounded-md border-gray-200 bg-gray-50 shadow-none focus:bg-white dark:bg-gray-900";

export default function K8sVersionDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: K8sVersionDialogProps) {
  const t = useTranslations("system.kubernetes.form");
  const editing = Boolean(initial);
  const [name, setName] = useState("");
  const [clusterType, setClusterType] = useState<string>(CLUSTER_AKS);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setClusterType(initial?.clusterType ?? CLUSTER_AKS);
    setAttempted(false);
  }, [open, initial]);

  const submit = () => {
    setAttempted(true);
    if (!name.trim()) return;
    onSave({
      id: initial?.id ?? `v-${crypto.randomUUID()}`,
      name: name.trim(),
      modifiedAt: new Date().toISOString(),
      status: "active",
      clusterType,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90dvh,32rem)] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <div className="shrink-0 px-6 pt-6 pb-2 pe-12">
          <DialogTitle className="text-lg font-semibold text-gray-900">
            {editing ? t("versionEditTitle") : t("versionTitle")}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-gray-500">
            {t("versionDescription")}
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
            <FieldLabel>{t("clusterType")}</FieldLabel>
            <Select value={clusterType} onValueChange={(value) => value && setClusterType(value)}>
              <SelectTrigger className={cn(inputClassName, "w-full")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CLUSTER_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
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
