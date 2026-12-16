"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useTranslations } from "next-intl";

type AuthenticationTabProps = {
  mfaEnabled: boolean;
  onMfaChange: (enabled: boolean) => void;
};

export default function AuthenticationTab({ mfaEnabled, onMfaChange }: AuthenticationTabProps) {
  const t = useTranslations("userManagement.authentication");

  return (
    <section className="max-w-3xl">
      <h2 className="text-base font-semibold text-gray-900">{t("mfa.heading")}</h2>
      <p className="mt-1 text-sm text-gray-500">{t("mfa.description")}</p>

      <Field orientation="horizontal" className="mt-6 items-start gap-3">
        <Checkbox
          checked={mfaEnabled}
          onCheckedChange={(value) => onMfaChange(value === true)}
          className="mt-0.5 size-[18px] rounded data-checked:border-brand-500 data-checked:bg-brand-500"
        />
        <div>
          <FieldLabel className="cursor-pointer text-sm font-semibold text-gray-900">
            {t("mfa.enable")}
          </FieldLabel>
          <FieldDescription className="mt-0.5 text-sm text-gray-500">
            {t("mfa.enableHint")}
          </FieldDescription>
        </div>
      </Field>
    </section>
  );
}
