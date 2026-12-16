"use client";

import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import ComponentCard from "@/components/common/component-card";
import { Link } from "@/i18n/navigation";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { useBillingStore } from "../hooks/use-billing-store";
import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";

export default function BillingSettingsPage() {
  const t = useTranslations("billing.settings");
  const tCommon = useTranslations("billing.common");
  const { state, updateProfile, hydrated } = useBillingStore();
  const [profile, setProfile] = useState(state.profile);
  const [saved, setSaved] = useState(false);

  if (!hydrated) {
    return <p className="p-8 text-sm">{tCommon("loading")}</p>;
  }

  const save = () => {
    updateProfile(profile);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tCommon("billing"), href: "/billing" },
          { label: t("crumb") },
        ]}
      />

      <ComponentCard title={t("accountTitle")} className="mb-4">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <Row label={t("accountId")} value={state.account.id} />
          <Row label={t("org")} value={state.profile.legalBusinessName} />
          <Row label={t("status")} value={state.account.billingStatus} />
          <Row
            label={t("currency")}
            value={
              <span className="inline-flex items-center gap-1.5">
                <BillingCurrencyIcon currency={state.account.currency} className="size-4" />
                {state.account.currency}
              </span>
            }
          />
          <Row label={t("cycle")} value={state.account.billingCycle} />
          <Row label={t("contact")} value={state.profile.billingEmail} />
        </dl>
      </ComponentCard>

      <ComponentCard title={t("currencyTitle")} className="mb-4">
        <p className="text-muted-foreground-sm text-sm">{t("currencyManagedInConfiguration")}</p>
        <Link
          href="/configuration/general-settings"
          className="mt-2 inline-block text-sm font-medium text-brand-emphasis hover:underline"
        >
          {t("currencyConfigurationLink")}
        </Link>
      </ComponentCard>

      <ComponentCard title={t("profileTitle")} className="mb-4">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          {(
            [
              ["legalBusinessName", profile.legalBusinessName],
              ["billingEmail", profile.billingEmail],
              ["contactPhone", profile.contactPhone ?? ""],
              ["country", profile.country],
              ["addressLine1", profile.addressLine1],
              ["addressLine2", profile.addressLine2 ?? ""],
              ["city", profile.city],
              ["stateEmirate", profile.stateEmirate],
              ["postalCode", profile.postalCode ?? ""],
              ["taxRegistrationNumber", profile.taxRegistrationNumber ?? ""],
            ] as const
          ).map(([key, val]) => (
            <Field key={key}>
              <FieldLabel>{t(`field.${key}`)}</FieldLabel>
              <Input
                value={val}
                onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
              />
            </Field>
          ))}
          <div className="flex items-center gap-3 sm:col-span-2">
            <Button type="submit" variant="brand" className={appPrimaryButtonClass}>
              {t("save")}
            </Button>
            {saved ? (
              <span className="text-sm font-medium leading-none text-brand-cyan-600">
                {t("saved")}
              </span>
            ) : null}
          </div>
        </form>
      </ComponentCard>

      <ComponentCard title={t("paymentMethodsTitle")} className="mb-4">
        <p className="text-muted-foreground-sm text-sm">{t("paymentDisconnected")}</p>
      </ComponentCard>

      <ComponentCard title={t("notificationsTitle")}>
        <div className="flex max-w-xl flex-col gap-3">
          {(
            Object.keys(profile.notifications) as (keyof typeof profile.notifications)[]
          ).map((key) => (
            <Field key={key} orientation="horizontal" className="w-full gap-2.5">
              <Checkbox
                id={key}
                checked={profile.notifications[key]}
                onCheckedChange={(v) =>
                  setProfile((p) => ({
                    ...p,
                    notifications: { ...p.notifications, [key]: Boolean(v) },
                  }))
                }
              />
              <Label
                htmlFor={key}
                className="cursor-pointer text-sm font-normal text-gray-700 dark:text-gray-300"
              >
                {t(`notify.${key}`)}
              </Label>
            </Field>
          ))}
        </div>
        <Button
          variant="brandOutline"
          className={`mt-3 ${appBrandOutlineButtonClass}`}
          onClick={save}
        >
          {t("saveNotifications")}
        </Button>
      </ComponentCard>
    </>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs text-xs">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
