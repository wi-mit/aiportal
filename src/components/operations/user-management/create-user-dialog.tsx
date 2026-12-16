"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { InfoCircleIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";
import type { UserRecord, UserRole } from "./data";

type CreateUserDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (user: UserRecord) => void;
  onUpdate?: (user: UserRecord) => void;
  initialUser?: UserRecord | null;
};

const inputClassName =
  "mt-2 h-10 rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 text-gray-700 shadow-none placeholder:text-gray-400 focus:bg-white aria-invalid:border-brand-magenta-500";

const radioClassName =
  "mt-0.5 data-checked:border-brand-500 data-checked:bg-brand-500 data-checked:hover:border-brand-600 data-checked:hover:bg-brand-600";

const emptyForm = { firstName: "", lastName: "", email: "", phone: "" };

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.slice(1).join(" "),
  };
}

export default function CreateUserDialog({
  open,
  onOpenChange,
  onCreate,
  onUpdate,
  initialUser,
}: CreateUserDialogProps) {
  const t = useTranslations("userManagement.create");
  const editing = Boolean(initialUser);
  const [access, setAccess] = useState<UserRole>("admin");
  const [form, setForm] = useState(emptyForm);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialUser) {
      const names = splitName(initialUser.name);
      setForm({
        firstName: names.firstName,
        lastName: names.lastName,
        email: initialUser.email,
        phone: "",
      });
      setAccess(initialUser.role);
      setAttempted(false);
      return;
    }
    setForm(emptyForm);
    setAccess("admin");
    setAttempted(false);
  }, [open, initialUser]);

  const roleLabel = access === "admin" ? t("roleAdmin") : t("roleReadOnly");

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setForm(emptyForm);
      setAccess("admin");
      setAttempted(false);
    }
    onOpenChange(next);
  };

  const invalid = (value: string) => attempted && !value.trim();

  const submit = () => {
    setAttempted(true);
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) return;
    const nextUser: UserRecord = {
      id: initialUser?.id ?? crypto.randomUUID(),
      name: `${form.firstName.trim()} ${form.lastName.trim()}`,
      email: form.email.trim(),
      role: access,
      lastAccessedAt: initialUser?.lastAccessedAt ?? null,
      firstLoginAt: initialUser?.firstLoginAt ?? null,
    };
    if (initialUser && onUpdate) {
      onUpdate(nextUser);
    } else {
      onCreate(nextUser);
    }
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[min(90dvh,40rem)] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <div className="shrink-0 px-6 pt-6 pb-2 pe-12">
          <DialogTitle className="text-lg font-semibold text-gray-900">
            {editing ? t("editTitle") : t("title")}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-gray-500">
            {editing ? t("editDescription") : t("description")}
          </DialogDescription>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-2">
          <SectionLabel>{t("accessLevel")}</SectionLabel>
          <RadioGroup
            value={access}
            onValueChange={(value) => setAccess(value as UserRole)}
            className="mt-3 grid grid-cols-1 gap-3 xsm:grid-cols-2"
          >
            <AccessCard
              value="admin"
              selected={access === "admin"}
              title={t("admin")}
              hint={t("adminHint")}
              onSelect={() => setAccess("admin")}
            />
            <AccessCard
              value="readOnly"
              selected={access === "readOnly"}
              title={t("readOnly")}
              hint={t("readOnlyHint")}
              onSelect={() => setAccess("readOnly")}
            />
          </RadioGroup>

          <div className="mt-3 flex items-start gap-2.5 rounded-md border border-brand-cyan-200 bg-brand-cyan-50 px-3.5 py-3 text-sm text-gray-700">
            <InfoCircleIcon className="mt-0.5 size-4 shrink-0 text-brand-cyan-500" />
            <p>
              {t("grantPrefix")}{" "}
              <span className="font-semibold text-gray-900">{roleLabel}</span>{" "}
              {t(`grantSuffix.${access}`)}
            </p>
          </div>

          <SectionLabel className="mt-2">{t("details")}</SectionLabel>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label={t("firstName")} required>
              <Input
                value={form.firstName}
                placeholder="John"
                aria-invalid={invalid(form.firstName) || undefined}
                onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                className={inputClassName}
              />
            </FormField>
            <FormField label={t("lastName")} required>
              <Input
                value={form.lastName}
                placeholder="Doe"
                aria-invalid={invalid(form.lastName) || undefined}
                onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label={t("workEmail")} required>
            <Input
              type="email"
              value={form.email}
              placeholder="john.doe@company.com"
              aria-invalid={invalid(form.email) || undefined}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className={inputClassName}
            />
          </FormField>
          <FormField label={t("phone")} optional>
            <Input
              value={form.phone}
              placeholder="+1 (555) 000-0000"
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              className={inputClassName}
            />
          </FormField>
        </div>

        <div className="flex shrink-0 justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className={cn(
              appOutlineButtonClass,
              "min-w-24 border-brand-200 text-brand-emphasis hover:bg-brand-50 dark:border-brand-500/30 dark:hover:bg-brand-500/10",
            )}
          >
            {t("cancel")}
          </Button>
          <Button type="button" onClick={submit} className="min-w-28 text-white">
            {editing ? t("saveEdit") : t("submit")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500", className)}>
      {children}
    </p>
  );
}

function FormField({
  label,
  required,
  optional,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("userManagement.create");
  return (
    <label className="mt-4 flex flex-col">
      <span className="flex items-center gap-1 text-sm font-semibold text-gray-900">
        {label}
        {required ? <span className="text-brand-magenta-500">*</span> : null}
        {optional ? (
          <span className="text-xs font-normal text-gray-500">{t("optional")}</span>
        ) : null}
      </span>
      {children}
    </label>
  );
}

function AccessCard({
  value,
  selected,
  title,
  hint,
  onSelect,
}: {
  value: UserRole;
  selected: boolean;
  title: string;
  hint: string;
  onSelect: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors",
        selected
          ? "border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10"
          : "border-gray-200 bg-white hover:bg-gray-50",
      )}
    >
      <RadioGroupItem value={value} className={radioClassName} />
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold text-gray-900">{title}</span>
        <span className="mt-0.5 text-xs text-gray-500">{hint}</span>
      </span>
    </div>
  );
}
