"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GearIcon,
  InfoCircleIcon,
  LayoutGridIcon,
  LockIcon,
  MailIcon,
} from "@/icons";
import OperationsFormFooter from "@/components/operations/operations-form-footer";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import OperationsSection from "@/components/operations/operations-section";
import { configurationPageCrumbs } from "@/components/operations/operations-crumbs";
import { useTranslations } from "next-intl";
import { readAccountCurrencyFromStorage } from "@/lib/billing-currency";
import { useEffect, useState } from "react";
import ApplicationsTab, {
  INITIAL_APPLICATIONS,
  type ApplicationsValues,
} from "./applications-tab";
import ContactTab, {
  contactHasUrlIssues,
  INITIAL_CONTACT,
  type ContactValues,
} from "./contact-tab";
import LoginAuthTab, {
  INITIAL_LOGIN_AUTH,
  type LoginAuthValues,
} from "./login-auth-tab";
import SettingsTabPanel, {
  INITIAL_SETTINGS_TAB,
  type SettingsTabValues,
} from "./settings-tab";

const INITIAL_BASIC = {
  description: "DeFiTech",
  domain: "National HyperAI",
  adminHost: "admin.defitech.hyperai.ai",
};

type BasicValues = typeof INITIAL_BASIC;

function cloneSettings(values: SettingsTabValues): SettingsTabValues {
  return {
    ...values,
    storageTypes: values.storageTypes.map((row) => ({ ...row })),
  };
}

function isSettingsDirty(current: SettingsTabValues, saved: SettingsTabValues) {
  return JSON.stringify(current) !== JSON.stringify(saved);
}

export default function GeneralSettingsScreen() {
  const t = useTranslations("generalSettings");
  const tCommon = useTranslations("operations.common");
  const [savedBasic, setSavedBasic] = useState<BasicValues>(INITIAL_BASIC);
  const [basic, setBasic] = useState<BasicValues>(INITIAL_BASIC);
  const [savedSettings, setSavedSettings] = useState<SettingsTabValues>(() =>
    cloneSettings(INITIAL_SETTINGS_TAB),
  );
  const [settings, setSettings] = useState<SettingsTabValues>(() =>
    cloneSettings(INITIAL_SETTINGS_TAB),
  );
  const [savedLogin, setSavedLogin] = useState<LoginAuthValues>(INITIAL_LOGIN_AUTH);
  const [login, setLogin] = useState<LoginAuthValues>(INITIAL_LOGIN_AUTH);
  const [savedContact, setSavedContact] = useState<ContactValues>(INITIAL_CONTACT);
  const [contact, setContact] = useState<ContactValues>(INITIAL_CONTACT);
  const [savedApps, setSavedApps] = useState<ApplicationsValues>(INITIAL_APPLICATIONS);
  const [apps, setApps] = useState<ApplicationsValues>(INITIAL_APPLICATIONS);
  const [contactAttempted, setContactAttempted] = useState(false);
  const [tab, setTab] = useState("basic-info");

  useEffect(() => {
    const syncCurrency = () => {
      const currency = readAccountCurrencyFromStorage();
      setSettings((current) => ({ ...current, currency }));
      setSavedSettings((current) => ({ ...current, currency }));
    };
    syncCurrency();
    window.addEventListener("billing-module-sync", syncCurrency);
    return () => window.removeEventListener("billing-module-sync", syncCurrency);
  }, []);

  const dirty =
    basic.description !== savedBasic.description ||
    basic.domain !== savedBasic.domain ||
    basic.adminHost !== savedBasic.adminHost ||
    isSettingsDirty(settings, savedSettings) ||
    JSON.stringify(login) !== JSON.stringify(savedLogin) ||
    JSON.stringify(contact) !== JSON.stringify(savedContact) ||
    JSON.stringify(apps) !== JSON.stringify(savedApps);

  const discard = () => {
    setBasic(savedBasic);
    setSettings(cloneSettings(savedSettings));
    setLogin(savedLogin);
    setContact(savedContact);
    setApps({
      ...savedApps,
      applications: savedApps.applications.map((item) => ({ ...item })),
    });
  };

  const save = () => {
    if (contactHasUrlIssues(contact)) {
      setContactAttempted(true);
      setTab("contact");
      return;
    }
    setContactAttempted(false);
    setSavedBasic(basic);
    setSavedSettings(cloneSettings(settings));
    setSavedLogin(login);
    setSavedContact(contact);
    setSavedApps({
      ...apps,
      applications: apps.applications.map((item) => ({ ...item })),
    });
  };

  const updateBasic = (key: keyof BasicValues, value: string) => {
    setBasic((current) => ({ ...current, [key]: value }));
  };

  return (
    <OperationsPageShell>
      <OperationsPageHero
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={configurationPageCrumbs(
          tCommon("crumbs.home"),
          tCommon("crumbs.configuration"),
          t("title"),
        )}
      />

      <Tabs
        value={tab}
        onValueChange={(value) => value && setTab(value)}
        className="min-w-0 gap-6"
      >
        <TabsList
          variant="line"
          className="h-auto min-h-12 w-full min-w-0 flex-nowrap justify-start gap-1 overflow-x-auto overflow-y-hidden no-scrollbar sm:gap-4"
        >
          <TabsTrigger value="basic-info" className="shrink-0">
            <InfoCircleIcon />
            {t("tabs.basicInfo")}
          </TabsTrigger>
          <TabsTrigger value="settings" className="shrink-0">
            <GearIcon />
            {t("tabs.settings")}
          </TabsTrigger>
          <TabsTrigger value="login-auth" className="shrink-0">
            <LockIcon />
            {t("tabs.loginAuth")}
          </TabsTrigger>
          <TabsTrigger value="contact" className="shrink-0">
            <MailIcon />
            {t("tabs.contact")}
          </TabsTrigger>
          <TabsTrigger value="applications" className="shrink-0">
            <LayoutGridIcon />
            {t("tabs.applications")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="basic-info" className="relative z-0 min-w-0 text-gray-900 dark:text-gray-100">
          <OperationsSection title={t("basic.heading")} description={t("basic.description")}>
            <div className="flex flex-col gap-6">
              <SettingField
                label={t("fields.name")}
                hint={t("fields.nameHint")}
                value="DeFiTech"
                disabled
              />
              <SettingField
                label={t("fields.description")}
                hint={t("fields.descriptionHint")}
                value={basic.description}
                onChange={(value) => updateBasic("description", value)}
              />
            </div>
          </OperationsSection>

          <OperationsSection
            title={t("domain.heading")}
            description={t("domain.description")}
            className="mt-6"
          >
            <div className="flex flex-col gap-6">
              <SettingField
                label={t("fields.domain")}
                hint={t("fields.domainHint")}
                required
                value={basic.domain}
                onChange={(value) => updateBasic("domain", value)}
              />
              <SettingField
                label={t("fields.adminHost")}
                hint={t("fields.adminHostHint")}
                required
                value={basic.adminHost}
                onChange={(value) => updateBasic("adminHost", value)}
              />
            </div>
          </OperationsSection>
        </TabsContent>

        <TabsContent value="settings" className="relative z-0 min-w-0 text-gray-900 dark:text-gray-100">
          <SettingsTabPanel values={settings} onChange={setSettings} />
        </TabsContent>
        <TabsContent value="login-auth" className="relative z-0 min-w-0 text-gray-900 dark:text-gray-100">
          <LoginAuthTab values={login} onChange={setLogin} />
        </TabsContent>
        <TabsContent value="contact" className="relative z-0 min-w-0 text-gray-900 dark:text-gray-100">
          <ContactTab values={contact} onChange={setContact} />
        </TabsContent>
        <TabsContent value="applications" className="relative z-0 min-w-0 text-gray-900 dark:text-gray-100">
          <ApplicationsTab values={apps} onChange={setApps} />
        </TabsContent>
      </Tabs>

      <OperationsFormFooter dirty={dirty} onDiscard={discard} onSave={save} />
    </OperationsPageShell>
  );
}

function SettingField({
  label,
  hint,
  required,
  value,
  disabled,
  onChange,
}: {
  label: string;
  hint: string;
  required?: boolean;
  value: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <Field>
      <FieldLabel className="gap-0.5">
        {label}
        {required ? <span className="text-brand-magenta-500">*</span> : null}
      </FieldLabel>
      <FieldDescription>{hint}</FieldDescription>
      <Input
        value={value}
        disabled={disabled}
        readOnly={disabled}
        onChange={(event) => onChange?.(event.target.value)}
        className="mt-2"
      />
    </Field>
  );
}
