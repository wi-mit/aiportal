"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import OperationsSection from "@/components/operations/operations-section";
import { isValidHttpUrl } from "@/lib/http-url";
import { useTranslations } from "next-intl";

export type ContactValues = {
  notificationEmail: string;
  senderEmail: string;
  helpdeskEmail: string;
  productName: string;
  supportTeam: string;
  copyright: string;
  termsUrl: string;
  docsUrl: string;
  privacyUrl: string;
};

export const INITIAL_CONTACT: ContactValues = {
  notificationEmail: "customer1@defitech.ae",
  senderEmail: "no-reply@defitech.ae",
  helpdeskEmail: "customer1@defitech.ae",
  productName: "DeFiTech",
  supportTeam: "DeFiTech",
  copyright: "DeFiTech",
  termsUrl: "",
  docsUrl: "",
  privacyUrl: "https://www.defitech.ae/privacy",
};

const REQUIRED_URL_FIELDS = ["termsUrl", "docsUrl", "privacyUrl"] as const;

export function contactUrlError(
  key: (typeof REQUIRED_URL_FIELDS)[number],
  values: ContactValues,
): "required" | "url" | null {
  const value = values[key].trim();
  if (!value) return "required";
  if (!isValidHttpUrl(value)) return "url";
  return null;
}

export function contactHasUrlIssues(values: ContactValues) {
  return REQUIRED_URL_FIELDS.some((key) => contactUrlError(key, values) !== null);
}

type ContactTabProps = {
  values: ContactValues;
  onChange: (values: ContactValues) => void;
};

export default function ContactTab({
  values,
  onChange,
}: ContactTabProps) {
  const t = useTranslations("generalSettings.contactTab");
  const set = (key: keyof ContactValues, value: string) =>
    onChange({ ...values, [key]: value });

  const urlError = (key: (typeof REQUIRED_URL_FIELDS)[number]) => {
    const issue = contactUrlError(key, values);
    if (issue === "url") return t("errors.url");
    if (issue === "required") return t("errors.required");
    return undefined;
  };

  return (
    <>
    <OperationsSection title={t("contact.heading")} description={t("contact.description")}>
      <div className="flex flex-col gap-6">
        <TextField
          required
          label={t("contact.notification")}
          hint={t("contact.notificationHint")}
          value={values.notificationEmail}
          onChange={(value) => set("notificationEmail", value)}
        />
        <TextField
          label={t("contact.sender")}
          hint={t("contact.senderHint")}
          value={values.senderEmail}
          onChange={(value) => set("senderEmail", value)}
        />
        <TextField
          required
          label={t("contact.helpdesk")}
          hint={t("contact.helpdeskHint")}
          value={values.helpdeskEmail}
          onChange={(value) => set("helpdeskEmail", value)}
        />
      </div>

      <h2 className="mt-8 text-base font-semibold text-gray-900">
        {t("additional.heading")}
      </h2>
      <p className="mt-1 text-sm text-gray-500">{t("additional.description")}</p>
      <div className="mt-6 flex flex-col gap-6">
        <TextField
          required
          label={t("additional.product")}
          hint={t("additional.productHint")}
          value={values.productName}
          onChange={(value) => set("productName", value)}
        />
        <TextField
          required
          label={t("additional.supportTeam")}
          hint={t("additional.supportTeamHint")}
          value={values.supportTeam}
          onChange={(value) => set("supportTeam", value)}
        />
        <TextField
          label={t("additional.copyright")}
          hint={t("additional.copyrightHint")}
          value={values.copyright}
          onChange={(value) => set("copyright", value)}
        />
        <TextField
          required
          label={t("additional.terms")}
          hint={t("additional.termsHint")}
          value={values.termsUrl}
          error={urlError("termsUrl")}
          onChange={(value) => set("termsUrl", value)}
        />
        <TextField
          required
          label={t("additional.docs")}
          hint={t("additional.docsHint")}
          value={values.docsUrl}
          error={urlError("docsUrl")}
          onChange={(value) => set("docsUrl", value)}
        />
      </div>
    </OperationsSection>

    <OperationsSection
      title={t("privacy.heading")}
      description={t("privacy.description")}
      className="mt-6"
    >
      <TextField
        required
        label={t("privacy.url")}
        hint={t("privacy.urlHint")}
        value={values.privacyUrl}
        error={urlError("privacyUrl")}
        onChange={(value) => set("privacyUrl", value)}
      />
    </OperationsSection>
    </>
  );
}

function TextField({
  label,
  hint,
  value,
  required,
  error,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  required?: boolean;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field>
      <FieldLabel className="gap-0.5 text-sm font-semibold text-gray-900">
        {label}
        {required ? <span className="text-brand-magenta-500">*</span> : null}
      </FieldLabel>
      <FieldDescription className="text-sm text-gray-500">{hint}</FieldDescription>
      <Input
        value={value}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2"
      />
      {error ? <p className="mt-1 text-xs text-brand-magenta-500">{error}</p> : null}
    </Field>
  );
}
