"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { EyeCloseIcon, EyeIcon, FloppyDiscIcon, InfoCircleIcon } from "@/icons";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import OperationsSection from "@/components/operations/operations-section";
import { configurationNestedCrumbs } from "@/components/operations/operations-crumbs";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

type SmtpConfig = {
  host: string;
  port: string;
  tls: boolean;
  username: string;
  password: string;
};

const EMPTY_CONFIG: SmtpConfig = {
  host: "",
  port: "",
  tls: false,
  username: "",
  password: "",
};

function isComplete(config: SmtpConfig) {
  return (
    config.host.trim() !== "" &&
    /^\d{1,5}$/.test(config.port.trim()) &&
    config.username.trim() !== "" &&
    config.password !== ""
  );
}

export default function SmtpScreen() {
  const t = useTranslations("system.smtp");
  const tCommon = useTranslations("operations.common");
  const [saved, setSaved] = useState<SmtpConfig>(EMPTY_CONFIG);
  const [draft, setDraft] = useState<SmtpConfig>(EMPTY_CONFIG);
  const [showPassword, setShowPassword] = useState(false);
  const [testSent, setTestSent] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const canSave = dirty && isComplete(draft);
  const canTest = !dirty && isComplete(saved);

  const update = (patch: Partial<SmtpConfig>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setTestSent(false);
  };

  return (
    <OperationsPageShell>
      <OperationsPageHero
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={configurationNestedCrumbs(
          tCommon("crumbs.home"),
          tCommon("crumbs.configuration"),
          tCommon("crumbs.system"),
          t("title"),
        )}
      />

      <OperationsSection title={t("title")}>
        <div className="flex flex-col gap-7">
          <FieldRow hint={t("hints.host")}>
            <Input
              value={draft.host}
              placeholder={t("fields.host")}
              onChange={(event) => update({ host: event.target.value })}
            />
          </FieldRow>

          <FieldRow hint={t("hints.port")}>
            <Input
              inputMode="numeric"
              value={draft.port}
              placeholder={t("fields.port")}
              onChange={(event) => update({ port: event.target.value.replace(/\D/g, "") })}
            />
          </FieldRow>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-gray-700 dark:text-gray-300">{t("tls")}</span>
            <HintIcon text={t("hints.tls")} />
            <Switch
              checked={draft.tls}
              onCheckedChange={(checked) => update({ tls: checked })}
              aria-label={t("tls")}
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {draft.tls ? t("tlsEnabled") : t("tlsDisabled")}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              {t("credentials")}
            </span>
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
              <FieldRow hint={t("hints.username")}>
                <Input
                  value={draft.username}
                  placeholder={t("fields.username")}
                  onChange={(event) => update({ username: event.target.value })}
                />
              </FieldRow>

              <FieldRow hint={t("hints.password")}>
                <div className="relative w-full">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={draft.password}
                    placeholder={t("fields.password")}
                    onChange={(event) => update({ password: event.target.value })}
                    className="pe-10"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute end-0 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                  >
                    {showPassword ? (
                      <EyeCloseIcon className="size-4" />
                    ) : (
                      <EyeIcon className="size-4" />
                    )}
                  </button>
                </div>
              </FieldRow>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-6 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className={appOutlineButtonClass}
                disabled={!canTest}
                onClick={() => setTestSent(true)}
              >
                {t("sendTest")}
              </Button>
              {testSent ? (
                <span className="text-xs text-brand-cyan-600 dark:text-brand-cyan-400">{t("testSent")}</span>
              ) : null}
            </div>
            <Button
              type="button"
              disabled={!canSave}
              className="min-w-28 gap-2"
              onClick={() => {
                setSaved(draft);
                setTestSent(false);
              }}
            >
              <FloppyDiscIcon className="size-4" />
              {t("save")}
            </Button>
          </div>
        </div>
      </OperationsSection>
    </OperationsPageShell>
  );
}

function FieldRow({ hint, children }: { hint: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">{children}</div>
      <HintIcon text={hint} />
    </div>
  );
}

function HintIcon({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        aria-label={text}
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      >
        <InfoCircleIcon className="size-4" />
      </TooltipTrigger>
      <TooltipContent side="top">{text}</TooltipContent>
    </Tooltip>
  );
}
