"use client";

import {
  appCompactBrandOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import type { DemoKeyValidationResult, DemoResourceType } from "@/lib/demo-deployment-api-key";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import DemoApiKeyCreatedDialog from "./demo-api-key-created-dialog";
import { useDemoDeploymentApiKey } from "./use-demo-deployment-api-key";

interface PlaygroundConnectPanelProps {
  resourceType: DemoResourceType;
  deploymentId: string;
  deploymentName: string;
  endpointLabel: string;
  deploymentBlocked?: boolean;
  deploymentBlockedMessage?: string;
  onViewApiAccess: () => void;
  onValidated: (rawKey: string) => void;
  onChangeKey: () => void;
  validated: boolean;
  /** Pre-fill paste field (e.g. key copied from API Access). */
  initialDraftKey?: string;
  className?: string;
}

function messageKey(result: DemoKeyValidationResult | null): string | null {
  if (!result || result === "valid") {
    return null;
  }
  if (result === "missing") {
    return "connect.errors.missing";
  }
  if (result === "invalid") {
    return "connect.errors.invalid";
  }
  if (result === "wrong-deployment") {
    return "connect.errors.wrongDeployment";
  }
  return "connect.errors.revoked";
}

export default function PlaygroundConnectPanel({
  resourceType,
  deploymentId,
  deploymentName,
  endpointLabel,
  deploymentBlocked,
  deploymentBlockedMessage,
  onViewApiAccess,
  onValidated,
  onChangeKey,
  validated,
  initialDraftKey,
  className,
}: PlaygroundConnectPanelProps) {
  const t = useTranslations("aiModels.shared.apiKeyPanel");
  const { validate, generate, regenerate, hasActiveKey } = useDemoDeploymentApiKey(
    resourceType,
    deploymentId,
  );
  const [draftKey, setDraftKey] = useState("");
  const [result, setResult] = useState<DemoKeyValidationResult | null>(null);
  const [collapsed, setCollapsed] = useState(validated);
  const [busy, setBusy] = useState(false);
  const [revealSecret, setRevealSecret] = useState<string | null>(null);

  useEffect(() => {
    setDraftKey(initialDraftKey ?? "");
    setResult(null);
    setCollapsed(false);
  }, [deploymentId, initialDraftKey, resourceType]);

  useEffect(() => {
    setCollapsed(validated);
  }, [validated]);

  async function handleValidate() {
    if (deploymentBlocked) {
      return;
    }
    setBusy(true);
    try {
      const next = await validate(draftKey);
      setResult(next);
      if (next === "valid") {
        onValidated(draftKey.trim());
        setCollapsed(true);
      }
    } finally {
      setBusy(false);
    }
  }

  function handleChangeKey() {
    setCollapsed(false);
    setDraftKey("");
    setResult(null);
    onChangeKey();
  }

  async function handleGenerateKey() {
    setBusy(true);
    try {
      const { secret } = hasActiveKey ? await regenerate() : await generate();
      setDraftKey(secret);
      setResult(null);
      setRevealSecret(secret);
    } finally {
      setBusy(false);
    }
  }

  if (deploymentBlocked) {
    return (
      <div
        className={cn(
          "rounded-md border border-dashed border-gray-300 bg-gray-50/80 p-4 dark:border-gray-700 dark:bg-gray-900/30",
          className,
        )}
      >
        <p className="text-sm font-semibold text-brand-emphasis">{t("connect.title")}</p>
        <p className="mt-2 text-sm text-muted-foreground-sm">
          {deploymentBlockedMessage ?? t("connect.blockedDeployment")}
        </p>
      </div>
    );
  }

  if (collapsed && validated) {
    return (
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-md border border-brand-200 bg-brand-50/80 px-4 py-3 dark:border-brand-500/30 dark:bg-brand-500/10",
          className,
        )}
      >
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="light" color="success" size="sm">
              {t("connect.acceptedBadge")}
            </Badge>
            <Badge {...appWizardMetaBadgeProps} size="sm">
              {t("demoConnection")}
            </Badge>
          </div>
          <p className="text-sm text-gray-800 dark:text-gray-100">{deploymentName}</p>
        </div>
        <Button
          type="button"
          className={appCompactBrandOutlineButtonClass}
          onClick={handleChangeKey}
        >
          {t("connect.changeKey")}
        </Button>
      </div>
    );
  }

  const errKey = messageKey(result);

  return (
    <>
    <div
      className={cn(
        "rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <p className="text-sm font-semibold text-brand-emphasis">{t("connect.title")}</p>
      <p className="mt-1 text-muted-foreground-xs">{t("connect.helper")}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field>
          <FieldLabel>{t("connect.deployment")}</FieldLabel>
          <Input readOnly value={deploymentName} />
        </Field>
        <Field>
          <FieldLabel>{t("connect.endpoint")}</FieldLabel>
          <Input readOnly value={endpointLabel} className="font-mono text-xs" />
        </Field>
      </div>
      <Field className="mt-3">
        <FieldLabel>{t("connect.apiKey")}</FieldLabel>
        <Input
          type="password"
          autoComplete="off"
          value={draftKey}
          onChange={(e) => setDraftKey(e.target.value)}
          placeholder={t("connect.apiKeyPlaceholder")}
        />
      </Field>
      {errKey ? (
        <p className="mt-2 text-sm text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
          {t(errKey)}
        </p>
      ) : null}
      {result === "valid" ? (
        <p className="mt-2 text-sm text-brand-cyan-700 dark:text-brand-cyan-300" role="status">
          {t("connect.accepted")}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          className={appCompactPrimaryButtonClass}
          disabled={busy || !draftKey.trim()}
          onClick={() => void handleValidate()}
        >
          {t("connect.validate")}
        </Button>
        <Button type="button" className={appCompactBrandOutlineButtonClass} onClick={onViewApiAccess}>
          {t("connect.viewApiAccess")}
        </Button>
        <Button
          type="button"
          className={appCompactBrandOutlineButtonClass}
          disabled={busy}
          onClick={() => void handleGenerateKey()}
        >
          {hasActiveKey ? t("regenerate") : t("generate")}
        </Button>
      </div>
    </div>
    <DemoApiKeyCreatedDialog
      secret={revealSecret}
      onClose={() => setRevealSecret(null)}
    />
    </>
  );
}