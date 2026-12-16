"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { EyeIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState } from "react";

export type LoginAuthValues = {
  loginLabel: string;
  ssoLabel: string;
  queryParam: string;
  signupLabel: string;
  signupUrl: string;
  layout: "default" | "split";
  commonIdp: boolean;
  usernameLogin: boolean;
};

export const INITIAL_LOGIN_AUTH: LoginAuthValues = {
  loginLabel: "Login",
  ssoLabel: "Login With SSO",
  queryParam: "",
  signupLabel: "Sign Up",
  signupUrl: "/signup",
  layout: "split",
  commonIdp: false,
  usernameLogin: false,
};

const inputClassName =
  "mt-2 h-10 rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 text-gray-700 shadow-none placeholder:text-gray-400 focus:bg-white";

const radioClassName =
  "mt-0.5 data-checked:border-brand-500 data-checked:bg-brand-500 data-checked:hover:border-brand-600 data-checked:hover:bg-brand-600";

type LoginAuthTabProps = {
  values: LoginAuthValues;
  onChange: (values: LoginAuthValues) => void;
};

export default function LoginAuthTab({ values, onChange }: LoginAuthTabProps) {
  const t = useTranslations("generalSettings.loginAuth");
  const [preview, setPreview] = useState(false);

  const set = (patch: Partial<LoginAuthValues>) => onChange({ ...values, ...patch });

  return (
    <section className="rounded-md ">
      <h2 className="text-base font-semibold text-gray-900">{t("signup.heading")}</h2>
      <p className="mt-1 text-sm text-gray-500">{t("signup.description")}</p>

      <div className="mt-6 flex flex-col gap-6">
        <TextField
          label={t("signup.loginLabel")}
          hint={t("signup.loginLabelHint")}
          value={values.loginLabel}
          onChange={(loginLabel) => set({ loginLabel })}
        />
        <TextField
          label={t("signup.ssoLabel")}
          hint={t("signup.ssoLabelHint")}
          value={values.ssoLabel}
          onChange={(ssoLabel) => set({ ssoLabel })}
        />
        <TextField
          label={t("signup.queryParam")}
          hint={t("signup.queryParamHint")}
          placeholder={t("signup.queryParamPlaceholder")}
          value={values.queryParam}
          onChange={(queryParam) => set({ queryParam })}
        />
        <TextField
          label={t("signup.signupLabel")}
          hint={t("signup.signupLabelHint")}
          value={values.signupLabel}
          onChange={(signupLabel) => set({ signupLabel })}
        />
        <TextField
          label={t("signup.signupUrl")}
          hint={t("signup.signupUrlHint")}
          value={values.signupUrl}
          onChange={(signupUrl) => set({ signupUrl })}
        />
      </div>

      <h2 className="mt-8 text-base font-semibold text-gray-900">{t("layout.heading")}</h2>
      <p className="mt-1 text-sm text-gray-500">{t("layout.description")}</p>
      <RadioGroup
        value={values.layout}
        onValueChange={(layout) => set({ layout: layout as LoginAuthValues["layout"] })}
        className="mt-4 gap-4"
      >
        <RadioChoice
          value="default"
          label={t("layout.default")}
          hint={t("layout.defaultHint")}
        />
        <RadioChoice value="split" label={t("layout.split")} hint={t("layout.splitHint")} />
      </RadioGroup>
      <Button
        type="button"
        variant="outline"
        onClick={() => setPreview((open) => !open)}
        className={cn(
          appOutlineButtonClass,
          "mt-4 border-brand-200 text-brand-emphasis hover:bg-brand-50 dark:border-brand-500/30 dark:hover:bg-brand-500/10",
        )}
      >
        <EyeIcon className="size-4" />
        {t("layout.preview")}
      </Button>
      {preview ? (
        <p className="mt-3 rounded-md border border-dashed border-brand-200 dark:border-brand-500/30 bg-white px-4 py-3 text-sm text-gray-600">
          {values.layout === "split" ? t("layout.previewOpen") : t("layout.previewDefault")}
        </p>
      ) : null}

      <h2 className="mt-8 text-base font-semibold text-gray-900">{t("idp.heading")}</h2>
      <p className="mt-1 text-sm text-gray-500">{t("idp.description")}</p>
      <div className="mt-5 flex flex-col gap-5">
        <CheckRow
          label={t("idp.common")}
          hint={t("idp.commonHint")}
          checked={values.commonIdp}
          onCheckedChange={(commonIdp) => set({ commonIdp })}
        />
        <CheckRow
          label={t("idp.username")}
          hint={t("idp.usernameHint")}
          checked={values.usernameLogin}
          onCheckedChange={(usernameLogin) => set({ usernameLogin })}
        />
      </div>
    </section>
  );
}

function TextField({
  label,
  hint,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field>
      <FieldLabel className="text-sm font-semibold text-gray-900">{label}</FieldLabel>
      <FieldDescription className="text-sm text-gray-500">{hint}</FieldDescription>
      <Input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={inputClassName}
      />
    </Field>
  );
}

function RadioChoice({
  value,
  label,
  hint,
}: {
  value: string;
  label: string;
  hint: string;
}) {
  return (
    <Field orientation="horizontal" className="items-start gap-3">
      <RadioGroupItem value={value} className={radioClassName} />
      <div>
        <FieldLabel className="cursor-pointer text-sm font-semibold text-gray-900">
          {label}
        </FieldLabel>
        <FieldDescription className="mt-0.5 text-sm text-gray-500">{hint}</FieldDescription>
      </div>
    </Field>
  );
}

function CheckRow({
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
        className="mt-0.5 size-[18px] rounded data-checked:border-brand-500 data-checked:bg-brand-500"
      />
      <div>
        <FieldLabel className="cursor-pointer text-sm font-semibold text-gray-900">
          {label}
        </FieldLabel>
        <FieldDescription className="mt-0.5 text-sm text-gray-500">{hint}</FieldDescription>
      </div>
    </Field>
  );
}
