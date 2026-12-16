"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useGpuInstancesStore } from "../hooks/use-gpu-instances-store";
import { getInstanceDisplayName } from "../lib/instance-record";
import type { GpuInstanceRecord } from "../mock/types";
import {
  gpuOutlineActionClass,
  gpuPrimaryActionClass,
} from "../shared/gpu-button-classes";

interface EditDisplayNameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: GpuInstanceRecord;
}

export default function EditDisplayNameDialog({
  open,
  onOpenChange,
  record,
}: EditDisplayNameDialogProps) {
  const t = useTranslations("gpuInstances.details.editDisplayName");
  const { setDisplayName } = useGpuInstancesStore();
  const [value, setValue] = useState(getInstanceDisplayName(record));

  useEffect(() => {
    if (open) {
      setValue(record.form.displayName?.trim() || record.form.displayName || "");
    }
  }, [open, record.form.displayName]);

  const save = () => {
    setDisplayName(record.id, value.trim());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { technical: record.form.instanceName })}
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>{t("label")}</FieldLabel>
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={record.form.instanceName}
            maxLength={80}
          />
        </Field>
        <p className="text-muted-foreground-xs">{t("hint")}</p>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className={gpuOutlineActionClass}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button type="button" className={gpuPrimaryActionClass} onClick={save}>
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}