"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { EyeIcon, LayoutGridIcon, ListIcon, PlusIcon, TrashBinIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState } from "react";

export type ApplicationItem = {
  id: string;
  name: string;
};

export type ApplicationsValues = {
  separator: string;
  grouping: boolean;
  view: "grid" | "list";
  applications: ApplicationItem[];
};

export const INITIAL_APPLICATIONS: ApplicationsValues = {
  separator: "Other Applications",
  grouping: false,
  view: "grid",
  applications: [],
};

const inputClassName =
  "mt-2 h-10 rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 text-gray-700 shadow-none focus:bg-white";

const radioClassName =
  "mt-0.5 data-checked:border-brand-500 data-checked:bg-brand-500 data-checked:hover:border-brand-600 data-checked:hover:bg-brand-600";

const outlineButton =
  "border-brand-200 dark:border-brand-500/30 bg-white text-brand-emphasis hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300";

type ApplicationsTabProps = {
  values: ApplicationsValues;
  onChange: (values: ApplicationsValues) => void;
};

export default function ApplicationsTab({ values, onChange }: ApplicationsTabProps) {
  const t = useTranslations("generalSettings.applicationsTab");
  const [preview, setPreview] = useState(true);
  const set = (patch: Partial<ApplicationsValues>) => onChange({ ...values, ...patch });
  const namedApps = values.applications.filter((item) => item.name.trim());

  const addApplication = () => {
    set({
      applications: [
        ...values.applications,
        { id: crypto.randomUUID(), name: "" },
      ],
    });
  };

  const updateApplication = (id: string, name: string) => {
    set({
      applications: values.applications.map((item) =>
        item.id === id ? { ...item, name } : item,
      ),
    });
  };

  const removeApplication = (id: string) => {
    set({ applications: values.applications.filter((item) => item.id !== id) });
  };

  return (
    <section className="rounded-md ">
      <h2 className="text-base font-semibold text-gray-900">{t("config.heading")}</h2>
      <p className="mt-1 text-sm text-gray-500">{t("config.description")}</p>

      <Field className="mt-6">
        <FieldLabel className="gap-0.5 text-sm font-semibold text-gray-900">
          {t("config.separator")}
          <span className="text-brand-magenta-500">*</span>
        </FieldLabel>
        <FieldDescription className="text-sm text-gray-500">
          {t("config.separatorHint")}
        </FieldDescription>
        <Input
          value={values.separator}
          onChange={(event) => set({ separator: event.target.value })}
          className={inputClassName}
        />
      </Field>

      <Field orientation="horizontal" className="mt-6 items-start gap-3">
        <Checkbox
          checked={values.grouping}
          onCheckedChange={(checked) => set({ grouping: checked === true })}
          className="mt-0.5 size-[18px] rounded data-checked:border-brand-500 data-checked:bg-brand-500"
        />
        <div>
          <FieldLabel className="cursor-pointer text-sm font-semibold text-gray-900">
            {t("config.grouping")}
          </FieldLabel>
          <FieldDescription className="mt-0.5 text-sm text-gray-500">
            {t("config.groupingHint")}
          </FieldDescription>
        </div>
      </Field>

      <h2 className="mt-8 text-base font-semibold text-gray-900">{t("view.heading")}</h2>
      <p className="mt-1 text-sm text-gray-500">{t("view.description")}</p>
      <RadioGroup
        value={values.view}
        onValueChange={(view) => set({ view: view as ApplicationsValues["view"] })}
        className="mt-4 gap-4"
      >
        <Field orientation="horizontal" className="items-start gap-3">
          <RadioGroupItem value="grid" className={radioClassName} />
          <div>
            <FieldLabel className="cursor-pointer gap-2 text-sm font-semibold text-gray-900">
              <LayoutGridIcon className="size-4 text-gray-500" />
              {t("view.grid")}
            </FieldLabel>
            <FieldDescription className="mt-0.5 text-sm text-gray-500">
              {t("view.gridHint")}
            </FieldDescription>
          </div>
        </Field>
        <Field orientation="horizontal" className="items-start gap-3">
          <RadioGroupItem value="list" className={radioClassName} />
          <div>
            <FieldLabel className="cursor-pointer gap-2 text-sm font-semibold text-gray-900">
              <ListIcon className="size-4 text-gray-500" />
              {t("view.list")}
            </FieldLabel>
            <FieldDescription className="mt-0.5 text-sm text-gray-500">
              {t("view.listHint")}
            </FieldDescription>
          </div>
        </Field>
      </RadioGroup>
      <Button
        type="button"
        variant="outline"
        onClick={() => setPreview((open) => !open)}
        className={cn(appOutlineButtonClass, "mt-4", outlineButton)}
      >
        <EyeIcon className="size-4" />
        {preview ? t("view.hidePreview") : t("view.preview")}
      </Button>
      {preview ? (
        <ApplicationsPreview view={values.view} applications={namedApps} />
      ) : null}

      <h2 className="mt-8 text-base font-semibold text-gray-900">
        {t("list.heading", { count: values.applications.length })}
      </h2>
      <p className="mt-1 text-sm text-gray-500">{t("list.description")}</p>

      {values.applications.length === 0 ? (
        <div className="mt-4 rounded-md border border-dashed border-gray-300 px-6 py-12 text-center">
          <p className="text-sm text-gray-500">{t("list.emptyTitle")}</p>
          <p className="mt-1 text-sm text-gray-400">{t("list.emptyHint")}</p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {values.applications.map((item, index) => (
            <div key={item.id} className="flex items-center gap-3">
              <Input
                value={item.name}
                aria-label={`${t("list.name")} ${index + 1}`}
                placeholder={t("list.name")}
                onChange={(event) => updateApplication(item.id, event.target.value)}
                className="h-10 rounded-md border-gray-200 bg-white shadow-none"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("list.remove")}
                onClick={() => removeApplication(item.id)}
                className="text-brand-magenta-500 hover:bg-brand-magenta-50 hover:text-brand-magenta-600"
              >
                <TrashBinIcon className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        onClick={addApplication}
        className={cn(appOutlineButtonClass, "mt-4", outlineButton)}
      >
        <PlusIcon className="size-4" />
        {t("list.add")}
      </Button>
    </section>
  );
}

function ApplicationsPreview({
  view,
  applications,
}: {
  view: ApplicationsValues["view"];
  applications: ApplicationItem[];
}) {
  const t = useTranslations("generalSettings.applicationsTab");

  if (applications.length === 0) {
    return (
      <p className="mt-3 rounded-md border border-dashed border-brand-200 bg-white px-4 py-3 text-sm text-gray-600 dark:border-brand-500/30">
        {t("view.previewEmpty")}
      </p>
    );
  }

  if (view === "list") {
    return (
      <ul className="mt-3 divide-y divide-gray-100 overflow-hidden rounded-md border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
        {applications.map((item) => (
          <li key={item.id} className="flex min-w-0 items-center gap-3 px-4 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-50 text-sm font-semibold text-brand-emphasis dark:bg-brand-500/15">
              {item.name.trim().slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 truncate text-sm font-medium text-gray-800 dark:text-white/90">
              {item.name.trim()}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {applications.map((item) => (
        <li
          key={item.id}
          className="flex min-w-0 flex-col items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-4 text-center dark:border-gray-800 dark:bg-white/3"
        >
          <span className="flex size-10 items-center justify-center rounded-md bg-brand-50 text-sm font-semibold text-brand-emphasis dark:bg-brand-500/15">
            {item.name.trim().slice(0, 1).toUpperCase()}
          </span>
          <span className="w-full truncate text-sm font-medium text-gray-800 dark:text-white/90">
            {item.name.trim()}
          </span>
        </li>
      ))}
    </ul>
  );
}
