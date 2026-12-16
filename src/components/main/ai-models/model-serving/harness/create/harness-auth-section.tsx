"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import PrincipalPickerField from "@/components/main/paas-journeys/components/principal-picker-field";
import type { AccessPrincipal } from "@/components/main/paas-journeys/lib/principal-picker-types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { GlobeIcon, KeyIcon, LockIcon, ShieldCheckIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { OIDC_SAMPLE_JSON, SAML_SAMPLE_JSON } from "../lib/harness-models";
import type { HarnessAuthMode } from "../mock/types";

interface HarnessAuthSectionProps {
  authMode: HarnessAuthMode;
  onAuthModeChange: (mode: HarnessAuthMode) => void;
  apiKeyPrincipals: AccessPrincipal[];
  onApiKeyPrincipalsChange: (next: AccessPrincipal[]) => void;
  localPassword: string;
  onResetLocalPassword: () => void;
}

const MODES: { id: HarnessAuthMode; icon: ReactNode; disabled?: boolean }[] = [
  { id: "api-key", icon: <KeyIcon className="size-5" aria-hidden /> },
  { id: "local", icon: <LockIcon className="size-5" aria-hidden /> },
  { id: "saml", icon: <ShieldCheckIcon className="size-5" aria-hidden />, disabled: true },
  { id: "oidc", icon: <GlobeIcon className="size-5" aria-hidden />, disabled: true },
];

export default function HarnessAuthSection({
  authMode,
  onAuthModeChange,
  apiKeyPrincipals,
  onApiKeyPrincipalsChange,
  localPassword,
  onResetLocalPassword,
}: HarnessAuthSectionProps) {
  const t = useTranslations("aiModels.modelServing.harness.wizard.auth");
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {MODES.map((mode) => (
          <NetworkAccessMethodCard
            key={mode.id}
            selected={authMode === mode.id}
            disabled={mode.disabled}
            title={t(`modes.${mode.id}.title`)}
            description={t(`modes.${mode.id}.description`)}
            icon={mode.icon}
            onSelect={() => {
              if (!mode.disabled) onAuthModeChange(mode.id);
            }}
          />
        ))}
      </div>

      {authMode === "api-key" ? (
        <div className="space-y-2">
          <p className="text-muted-foreground-xs">{t("apiKeyHint")}</p>
          <PrincipalPickerField value={apiKeyPrincipals} onChange={onApiKeyPrincipalsChange} />
        </div>
      ) : null}

      {authMode === "local" ? (
        <Alert variant="warning">
          <AlertTitle>{t("localTitle")}</AlertTitle>
          <AlertDescription>
            <p>{t("localBody")}</p>
            <code className="mt-2 block rounded bg-white px-2 py-1 font-mono text-sm text-gray-900 dark:bg-gray-900 dark:text-white">
              {localPassword}
            </code>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                className={appCompactOutlineButtonClass}
                onClick={() => {
                  void navigator.clipboard?.writeText(localPassword);
                  setCopied(true);
                }}
              >
                {copied ? t("copied") : t("copy")}
              </Button>
              <Button
                type="button"
                className={appCompactOutlineButtonClass}
                onClick={() => {
                  onResetLocalPassword();
                  setCopied(false);
                }}
              >
                {t("reset")}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : null}

      <div
        aria-disabled
        className="grid gap-2 rounded-md border border-dashed border-gray-200 p-3 opacity-60 sm:grid-cols-2 dark:border-gray-700"
      >
        <p className="text-muted-foreground-xs sm:col-span-2">{t("ssoSampleHint")}</p>
        {[
          { label: "SAML", json: SAML_SAMPLE_JSON },
          { label: "OIDC", json: OIDC_SAMPLE_JSON },
        ].map((sample) => (
          <div key={sample.label} className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-gray-600 dark:text-gray-300">{sample.label}</p>
            <pre className="custom-scrollbar max-h-48 cursor-not-allowed overflow-auto rounded-md bg-gray-100 p-2 font-mono text-[11px] text-gray-600 select-none dark:bg-gray-900 dark:text-gray-400">
              {sample.json}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
