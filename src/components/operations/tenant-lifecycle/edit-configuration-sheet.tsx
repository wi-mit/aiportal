"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PlusIcon, TrashBinIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useRef, type ReactNode } from "react";
import { TENANT_TEMPLATES, type OverrideRow, type TenantConfig } from "./data";

type EditConfigurationSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subtitle: string;
  draft: TenantConfig;
  onDraftChange: (draft: TenantConfig) => void;
  onSave: () => void;
};

const TEMPLATE_NAMES = TENANT_TEMPLATES.map((template) => template.name);

const headingClassName = "text-base font-semibold text-gray-900";
const descriptionClassName = "mt-1 text-sm text-gray-500";
const inputClassName =
  "h-10 rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 text-gray-700 shadow-none focus:bg-white";
const addButtonClassName =
  "border-brand-200 dark:border-brand-500/30 bg-white text-brand-emphasis hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300";
const cardClassName = "rounded-md border border-gray-200 bg-white p-5";

export default function EditConfigurationSheet({
  open,
  onOpenChange,
  subtitle,
  draft,
  onDraftChange,
  onSave,
}: EditConfigurationSheetProps) {
  const t = useTranslations("tenantLifecycle.sheet");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const setTemplate = (template: string | null) => onDraftChange({ ...draft, template });
  const setEnv = (envOverrides: OverrideRow[]) => onDraftChange({ ...draft, envOverrides });
  const setVariables = (variableOverrides: OverrideRow[]) =>
    onDraftChange({ ...draft, variableOverrides });
  const addFiles = (names: string[]) =>
    onDraftChange({
      ...draft,
      fileOverrides: [
        ...draft.fileOverrides,
        ...names.map((name) => ({ id: crypto.randomUUID(), name })),
      ],
    });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-2xl">
        <SheetHeader className="gap-1 border-b border-gray-200 px-6 py-5 pe-12">
          <SheetTitle className="text-base font-semibold text-gray-900">
            {t("title")}
          </SheetTitle>
          <SheetDescription className="text-sm text-gray-500">{subtitle}</SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-6 py-6">
          <section>
            <h3 className={headingClassName}>{t("templateHeading")}</h3>
            <p className={descriptionClassName}>{t("templateDescription")}</p>
            <div className="mt-5">
              <p className="flex gap-0.5 text-sm font-semibold text-gray-900">
                {t("nameLabel")}
                <span className="text-brand-magenta-500">*</span>
              </p>
              <p className="mt-1 text-sm text-gray-500">{t("nameHint")}</p>
              <Combobox
                items={TEMPLATE_NAMES}
                value={draft.template}
                onValueChange={(value: string | null) => setTemplate(value)}
              >
                <ComboboxInput
                  placeholder={t("namePlaceholder")}
                  showTrigger
                  showClear
                  className="mt-2 h-11 w-full rounded-md border-gray-300 bg-white"
                />
                <ComboboxContent>
                  <ComboboxEmpty>{t("noTemplates")}</ComboboxEmpty>
                  <ComboboxList>
                    {(item: string) => (
                      <ComboboxItem key={item} value={item}>
                        {item}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
          </section>

          <section>
            <h3 className={headingClassName}>{t("overridesHeading")}</h3>
            <p className={descriptionClassName}>{t("overridesDescription")}</p>

            <div className="mt-5 flex flex-col gap-4">
              <div className={cardClassName}>
                <h4 className="text-sm font-semibold text-gray-900">{t("envTitle")}</h4>
                {draft.envOverrides.length === 0 ? (
                  <EmptyState
                    icon={<span className="font-mono text-sm">(x)</span>}
                    title={t("envTitle")}
                    hint={t("envHint")}
                    action={t("addEnv")}
                    onAction={() =>
                      setEnv([...draft.envOverrides, { id: crypto.randomUUID(), key: "", value: "" }])
                    }
                  />
                ) : (
                  <>
                    <div className="mt-4 flex flex-col gap-3">
                      <OverrideRows
                        rows={draft.envOverrides}
                        onChange={setEnv}
                        keyPlaceholder={t("keyPlaceholder")}
                        valuePlaceholder={t("valuePlaceholder")}
                        removeLabel={t("remove")}
                      />
                      <AddButton
                        label={t("addEnv")}
                        onClick={() =>
                          setEnv([
                            ...draft.envOverrides,
                            { id: crypto.randomUUID(), key: "", value: "" },
                          ])
                        }
                      />
                    </div>
                  </>
                )}
              </div>

              <div className={cardClassName}>
                <h4 className="text-sm font-semibold text-gray-900">{t("variableTitle")}</h4>
                {draft.variableOverrides.length === 0 ? (
                  <EmptyState
                    icon={<span className="font-mono text-sm">{"{ }"}</span>}
                    title={t("variableTitle")}
                    hint={t("variableHint")}
                    action={t("addVariable")}
                    onAction={() =>
                      setVariables([
                        ...draft.variableOverrides,
                        { id: crypto.randomUUID(), key: "", value: "" },
                      ])
                    }
                  />
                ) : (
                  <>
                    <div className="mt-4 flex flex-col gap-3">
                      <OverrideRows
                        rows={draft.variableOverrides}
                        onChange={setVariables}
                        keyPlaceholder={t("keyPlaceholder")}
                        valuePlaceholder={t("valuePlaceholder")}
                        removeLabel={t("remove")}
                      />
                      <AddButton
                        label={t("addVariable")}
                        onClick={() =>
                          setVariables([
                            ...draft.variableOverrides,
                            { id: crypto.randomUUID(), key: "", value: "" },
                          ])
                        }
                      />
                    </div>
                  </>
                )}
              </div>

              <div className={cardClassName}>
                <h4 className="text-sm font-semibold text-gray-900">{t("fileTitle")}</h4>
                <div className="mt-4 flex flex-col gap-3">
                  {draft.fileOverrides.length > 0 ? (
                    <ul className="flex flex-col gap-2">
                      {draft.fileOverrides.map((file) => (
                        <li
                          key={file.id}
                          className="flex items-center justify-between gap-3 rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-700"
                        >
                          <span className="truncate">{file.name}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={t("remove")}
                            onClick={() =>
                              onDraftChange({
                                ...draft,
                                fileOverrides: draft.fileOverrides.filter(
                                  (item) => item.id !== file.id,
                                ),
                              })
                            }
                            className="text-brand-magenta-500 hover:bg-brand-magenta-50 hover:text-brand-magenta-600"
                          >
                            <TrashBinIcon className="size-4" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-md border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
                      {t("fileHint")}
                    </p>
                  )}
                  <div className="flex justify-center">
                    <AddButton label={t("addFile")} onClick={() => fileInputRef.current?.click()} />
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(event) => {
                      const names = Array.from(event.target.files ?? []).map((file) => file.name);
                      if (names.length > 0) addFiles(names);
                      event.target.value = "";
                    }}
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className={cn(appOutlineButtonClass, "min-w-24")}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            onClick={onSave}
            className="min-w-24 text-white "
          >
            {t("save")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function EmptyState({
  icon,
  title,
  hint,
  action,
  onAction,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="mt-4 flex flex-col items-center gap-2 py-4 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
        {icon}
      </span>
      <p className="mt-1 text-sm font-semibold text-gray-900">{title}</p>
      <p className="max-w-md text-sm text-gray-500">{hint}</p>
      <AddButton label={action} onClick={onAction} className="mt-2" />
    </div>
  );
}

function AddButton({
  label,
  onClick,
  className,
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      className={cn(appOutlineButtonClass, addButtonClassName, className)}
    >
      <PlusIcon className="size-4" />
      {label}
    </Button>
  );
}

function OverrideRows({
  rows,
  onChange,
  keyPlaceholder,
  valuePlaceholder,
  removeLabel,
}: {
  rows: OverrideRow[];
  onChange: (rows: OverrideRow[]) => void;
  keyPlaceholder: string;
  valuePlaceholder: string;
  removeLabel: string;
}) {
  const update = (id: string, patch: Partial<OverrideRow>) =>
    onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <div
          key={row.id}
          className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <Input
            value={row.key}
            placeholder={keyPlaceholder}
            onChange={(event) => update(row.id, { key: event.target.value })}
            className={inputClassName}
          />
          <Input
            value={row.value}
            placeholder={valuePlaceholder}
            onChange={(event) => update(row.id, { value: event.target.value })}
            className={inputClassName}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={removeLabel}
            onClick={() => onChange(rows.filter((item) => item.id !== row.id))}
            className="text-brand-magenta-500 hover:bg-brand-magenta-50 hover:text-brand-magenta-600"
          >
            <TrashBinIcon className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
