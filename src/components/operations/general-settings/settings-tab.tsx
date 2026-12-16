"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import { persistAccountCurrency } from "@/lib/billing-currency";
import type { BillingCurrency } from "@/lib/billing-currency";
import { PlusIcon, TrashBinIcon, UaeFlagIcon, UsFlagIcon } from "@/icons";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

export type StorageTypeRow = {
  id: string;
  value: string;
  label: string;
  logoUrl: string;
};

export type SettingsTabValues = {
  loadBalancer: boolean;
  selfSignup: boolean;
  apiDocs: boolean;
  disableSystemDomain: boolean;
  hidePortalTitle: boolean;
  hideControllerVersion: boolean;
  currency: BillingCurrency;
  tokenFactory: boolean;
  skuCreation: boolean;
  serialConsole: boolean;
  paasctl: boolean;
  newExperience: boolean;
  customizeStorage: boolean;
  storageTypes: StorageTypeRow[];
};

export const INITIAL_SETTINGS_TAB: SettingsTabValues = {
  loadBalancer: true,
  selfSignup: true,
  apiDocs: true,
  disableSystemDomain: false,
  hidePortalTitle: false,
  hideControllerVersion: false,
  currency: "AED",
  tokenFactory: true,
  skuCreation: false,
  serialConsole: false,
  paasctl: false,
  newExperience: false,
  customizeStorage: false,
  storageTypes: [
    {
      id: "1",
      value: "CUSTOM",
      label: "CUSTOM",
      logoUrl: "https://example.com/icon.png",
    },
    {
      id: "2",
      value: "weka",
      label: "weka",
      logoUrl: "https://example.com/icon.png",
    },
    {
      id: "3",
      value: "nfs",
      label: "nfs",
      logoUrl: "https://example.com/icon.png",
    },
    {
      id: "4",
      value: "s3",
      label: "s3",
      logoUrl: "https://example.com/icon.png",
    },
    {
      id: "5",
      value: "ecs",
      label: "ecs",
      logoUrl: "https://example.com/icon.png",
    },
  ],
};

const checkboxClass =
  "mt-0.5 size-[18px] rounded border-gray-300 data-checked:border-brand-500 data-checked:bg-brand-500 data-checked:hover:border-brand-600 data-checked:hover:bg-brand-600";

type SettingsTabProps = {
  values: SettingsTabValues;
  onChange: (values: SettingsTabValues) => void;
};

export default function SettingsTabPanel({ values, onChange }: SettingsTabProps) {
  const t = useTranslations("generalSettings.settingsTab");
  const tActions = useTranslations("generalSettings.actions");

  const setFlag = (key: keyof SettingsTabValues, checked: boolean) => {
    onChange({ ...values, [key]: checked });
  };

  const updateStorageRow = (
    id: string,
    key: keyof Omit<StorageTypeRow, "id">,
    value: string,
  ) => {
    onChange({
      ...values,
      storageTypes: values.storageTypes.map((row) =>
        row.id === id ? { ...row, [key]: value } : row,
      ),
    });
  };

  const removeStorageRow = (id: string) => {
    onChange({
      ...values,
      storageTypes: values.storageTypes.filter((row) => row.id !== id),
    });
  };

  const addStorageRow = () => {
    onChange({
      ...values,
      storageTypes: [
        ...values.storageTypes,
        {
          id: crypto.randomUUID(),
          value: "",
          label: "",
          logoUrl: "https://example.com/icon.png",
        },
      ],
    });
  };

  return (
    <section className="rounded-md ">
      <SettingsSection
        heading={t("general.heading")}
        description={t("general.description")}
      >
        <ToggleRow
          label={t("general.loadBalancer")}
          hint={t("general.loadBalancerHint")}
          checked={values.loadBalancer}
          onCheckedChange={(checked) => setFlag("loadBalancer", checked)}
        />
        <ToggleRow
          label={t("general.selfSignup")}
          hint={t("general.selfSignupHint")}
          checked={values.selfSignup}
          onCheckedChange={(checked) => setFlag("selfSignup", checked)}
        />
        <ToggleRow
          label={t("general.apiDocs")}
          hint={t("general.apiDocsHint")}
          checked={values.apiDocs}
          onCheckedChange={(checked) => setFlag("apiDocs", checked)}
        />
        <ToggleRow
          label={t("general.disableSystemDomain")}
          hint={t("general.disableSystemDomainHint")}
          checked={values.disableSystemDomain}
          onCheckedChange={(checked) => setFlag("disableSystemDomain", checked)}
        />
        <ToggleRow
          label={t("general.hidePortalTitle")}
          hint={t("general.hidePortalTitleHint")}
          checked={values.hidePortalTitle}
          onCheckedChange={(checked) => setFlag("hidePortalTitle", checked)}
        />
        <ToggleRow
          label={t("general.hideControllerVersion")}
          hint={t("general.hideControllerVersionHint")}
          checked={values.hideControllerVersion}
          onCheckedChange={(checked) =>
            setFlag("hideControllerVersion", checked)
          }
        />
      </SettingsSection>

      <SettingsSection
        className="mt-10"
        heading={t("billing.heading")}
        description={t("billing.description")}
      >
        <Field className="max-w-md">
          <FieldLabel className="text-sm font-semibold text-gray-900">
            {t("billing.currency")}
          </FieldLabel>
          <FieldDescription className="text-sm text-gray-500">
            {t("billing.currencyHint")}
          </FieldDescription>
          <Select
            value={values.currency}
            onValueChange={(currency) => {
              if (currency === "AED" || currency === "USD") {
                onChange({ ...values, currency });
                persistAccountCurrency(currency);
              }
            }}
          >
            <SelectTrigger className="mt-2 h-10 rounded-md border-gray-200 bg-white shadow-none dark:border-gray-700 dark:bg-white/3">
              <span className="flex flex-1 items-center gap-2 truncate text-start text-gray-800 dark:text-white/90">
                <BillingCurrencyIcon currency={values.currency} className="size-5 shrink-0" />
                {values.currency === "AED" ? t("billing.aed") : t("billing.usd")}
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AED">
                <span className="flex items-center gap-2">
                  <UaeFlagIcon className="size-5 shrink-0 rounded-sm" />
                  {t("billing.aed")}
                </span>
              </SelectItem>
              <SelectItem value="USD">
                <span className="flex items-center gap-2">
                  <UsFlagIcon className="size-5 shrink-0 rounded-sm" />
                  {t("billing.usd")}
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </SettingsSection>

      <SettingsSection
        className="mt-10"
        heading={t("capabilities.heading")}
        description={t("capabilities.description")}
      >
        <ToggleRow
          label={t("capabilities.tokenFactory")}
          hint={t("capabilities.tokenFactoryHint")}
          checked={values.tokenFactory}
          onCheckedChange={(checked) => setFlag("tokenFactory", checked)}
        />
        <ToggleRow
          label={t("capabilities.skuCreation")}
          hint={t("capabilities.skuCreationHint")}
          checked={values.skuCreation}
          onCheckedChange={(checked) => setFlag("skuCreation", checked)}
        />
        <ToggleRow
          label={t("capabilities.serialConsole")}
          hint={t("capabilities.serialConsoleHint")}
          checked={values.serialConsole}
          onCheckedChange={(checked) => setFlag("serialConsole", checked)}
        />
        <ToggleRow
          label={t("capabilities.paasctl")}
          hint={t("capabilities.paasctlHint")}
          checked={values.paasctl}
          onCheckedChange={(checked) => setFlag("paasctl", checked)}
        />
        <ToggleRow
          label={t("capabilities.newExperience")}
          hint={t("capabilities.newExperienceHint")}
          checked={values.newExperience}
          onCheckedChange={(checked) => setFlag("newExperience", checked)}
        />
      </SettingsSection>

      <SettingsSection
        className="mt-10"
        heading={t("storage.heading")}
        description={t("storage.description")}
      >
        <ToggleRow
          label={t("storage.customize")}
          hint={t("storage.customizeHint")}
          checked={values.customizeStorage}
          onCheckedChange={(checked) => setFlag("customizeStorage", checked)}
        />

        <div
          className={cn(
            "mt-6",
            !values.customizeStorage && "pointer-events-none opacity-50",
          )}
        >
          <h3 className="text-sm font-semibold text-gray-900">
            {t("storage.typesHeading")}
          </h3>
          <p className="mt-1 text-sm text-gray-500">{t("storage.typesHint")}</p>

          <div className="mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-200">
                  <TableCell
                    isHeader
                    className="px-0 py-2 text-start text-xs font-semibold tracking-wide text-gray-500 uppercase"
                  >
                    {t("storage.value")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-3 py-2 text-start text-xs font-semibold tracking-wide text-gray-500 uppercase"
                  >
                    {t("storage.label")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-3 py-2 text-start text-xs font-semibold tracking-wide text-gray-500 uppercase"
                  >
                    {t("storage.logoUrl")}
                  </TableCell>
                  <TableCell isHeader className="w-10 px-0 py-2" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {values.storageTypes.map((row) => (
                  <TableRow key={row.id} className="border-b border-gray-100">
                    <TableCell className="px-0 py-2 align-middle">
                      <Input
                        value={row.value}
                        disabled={!values.customizeStorage}
                        onChange={(event) =>
                          updateStorageRow(row.id, "value", event.target.value)
                        }
                        className="h-9 rounded-md border-gray-200 bg-white shadow-none disabled:bg-gray-50 dark:bg-gray-900 disabled:text-gray-600 disabled:opacity-100"
                      />
                    </TableCell>
                    <TableCell className="px-3 py-2 align-middle">
                      <Input
                        value={row.label}
                        disabled={!values.customizeStorage}
                        onChange={(event) =>
                          updateStorageRow(row.id, "label", event.target.value)
                        }
                        className="h-9 rounded-md border-gray-200 bg-white shadow-none disabled:bg-gray-50 dark:bg-gray-900 disabled:text-gray-600 disabled:opacity-100"
                      />
                    </TableCell>
                    <TableCell className="px-3 py-2 align-middle">
                      <Input
                        value={row.logoUrl}
                        disabled={!values.customizeStorage}
                        onChange={(event) =>
                          updateStorageRow(
                            row.id,
                            "logoUrl",
                            event.target.value,
                          )
                        }
                        className="h-9 rounded-md border-gray-200 bg-white shadow-none disabled:bg-gray-50 dark:bg-gray-900 disabled:text-gray-600 disabled:opacity-100"
                      />
                    </TableCell>
                    <TableCell className="px-0 py-2 align-middle">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={!values.customizeStorage}
                        aria-label={t("storage.deleteType")}
                        onClick={() => removeStorageRow(row.id)}
                        className="text-brand-magenta-500 hover:bg-brand-magenta-50 hover:text-brand-magenta-600 disabled:text-brand-magenta-300"
                      >
                        <TrashBinIcon className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={!values.customizeStorage}
            onClick={addStorageRow}
            className={cn(
              appOutlineButtonClass,
              "mt-4 border-brand-200 text-brand-emphasis hover:bg-brand-50 hover:text-brand-600 dark:border-brand-500/30 dark:hover:bg-brand-500/10 dark:hover:text-brand-300",
            )}
          >
            <PlusIcon className="size-4" />
            {tActions("addType")}
          </Button>
        </div>
      </SettingsSection>
    </section>
  );
}

function SettingsSection({
  heading,
  description,
  className,
  children,
}: {
  heading: string;
  description: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="text-base font-semibold text-gray-900">{heading}</h2>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </div>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <Field orientation="horizontal" className="items-start gap-3">
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className={checkboxClass}
      />
      <div className="min-w-0 flex-1">
        <FieldLabel className="cursor-pointer text-sm font-semibold text-gray-900">
          {label}
        </FieldLabel>
        <FieldDescription className="mt-0.5 text-sm text-gray-500">
          {hint}
        </FieldDescription>
      </div>
    </Field>
  );
}
