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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import type {
  NewTicketDialogProps,
  SupportTicketCategory,
  SupportTicketPriority,
} from "./types";

const CATEGORIES: SupportTicketCategory[] = [
  "compute",
  "ai",
  "storage",
  "billing",
  "identity",
];

const PRIORITIES: SupportTicketPriority[] = ["high", "medium", "low"];

export default function NewTicketDialog({
  open,
  onOpenChange,
  onCreate,
  initialDraft,
}: NewTicketDialogProps) {
  const t = useTranslations("support");
  const tCommon = useTranslations("common");
  const [subject, setSubject] = useState("");
  const [resource, setResource] = useState("");
  const [details, setDetails] = useState("");
  const [category, setCategory] = useState<SupportTicketCategory>("compute");
  const [priority, setPriority] = useState<SupportTicketPriority>("medium");

  const reset = () => {
    setSubject("");
    setResource("");
    setDetails("");
    setCategory("compute");
    setPriority("medium");
  };

  useEffect(() => {
    if (!open) return;
    if (!initialDraft) {
      reset();
      return;
    }
    setSubject(initialDraft.subject ?? "");
    setResource(initialDraft.resource ?? "");
    setDetails(initialDraft.details ?? "");
    setCategory(initialDraft.category ?? "compute");
    setPriority(initialDraft.priority ?? "medium");
  }, [open, initialDraft]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!subject.trim()) return;
    onCreate({
      id: `SUP-${Math.floor(1100 + Math.random() * 800)}`,
      subjectKey: "custom",
      subject: subject.trim(),
      category,
      status: "open",
      priority,
      resource: resource.trim() || "—",
      updatedAt: new Date().toISOString(),
    });
    reset();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[min(90dvh,40rem)] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 px-6 pt-6 pb-2 pe-14">
            <DialogTitle className="pe-2 text-lg font-semibold break-words text-gray-900">
              {t("dialog.title")}
            </DialogTitle>
            <DialogDescription className="mt-1 pe-2 text-sm break-words text-gray-500">
              {t("dialog.description")}
            </DialogDescription>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-2">
            <Field>
              <FieldLabel>{t("dialog.subject")}</FieldLabel>
              <Input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder={t("dialog.subjectPlaceholder")}
                required
              />
            </Field>
            <Field>
              <FieldLabel>{t("dialog.resource")}</FieldLabel>
              <Input
                value={resource}
                onChange={(event) => setResource(event.target.value)}
                placeholder={t("dialog.resourcePlaceholder")}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>{t("col.category")}</FieldLabel>
                <Select
                  value={category}
                  onValueChange={(value) =>
                    value && setCategory(value as SupportTicketCategory)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {t(`category.${item}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>{t("col.priority")}</FieldLabel>
                <Select
                  value={priority}
                  onValueChange={(value) =>
                    value && setPriority(value as SupportTicketPriority)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {t(`priority.${item}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field>
              <FieldLabel>{t("dialog.details")}</FieldLabel>
              <Textarea
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder={t("dialog.detailsPlaceholder")}
                rows={4}
              />
            </Field>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-200 bg-white px-6 py-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className={cn(appOutlineButtonClass, "min-w-24")}
            >
              {tCommon("cancel")}
            </Button>
            <Button type="submit">{t("dialog.submit")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
