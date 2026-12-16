"use client";

import {
  appBrandOutlineButtonClass,
  appCompactOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import KeyValueRow from "@/components/common/key-value-row";
import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import type { DemoResourceType } from "@/lib/demo-deployment-api-key";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import DemoApiKeyCreatedDialog from "./demo-api-key-created-dialog";
import { useDemoDeploymentApiKey } from "./use-demo-deployment-api-key";

interface DemoApiAccessPanelProps {
  resourceType: DemoResourceType;
  deploymentId: string;
  deploymentName: string;
  authMethodLabel: string;
  onKeyGenerated?: () => void;
  onKeyRevoked?: () => void;
}

export default function DemoApiAccessPanel({
  resourceType,
  deploymentId,
  deploymentName,
  authMethodLabel,
  onKeyGenerated,
  onKeyRevoked,
}: DemoApiAccessPanelProps) {
  const t = useTranslations("aiModels.shared.apiKeyPanel");
  const format = useFormatter();
  const { registration, generate, regenerate, revoke, hasActiveKey } =
    useDemoDeploymentApiKey(resourceType, deploymentId);
  const [revealSecret, setRevealSecret] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleGenerate() {
    setBusy(true);
    try {
      const { secret } = hasActiveKey ? await regenerate() : await generate();
      setRevealSecret(secret);
      onKeyGenerated?.();
    } finally {
      setBusy(false);
    }
  }

  function handleRevoke() {
    revoke();
    onKeyRevoked?.();
  }

  const statusLabel = !registration
    ? t("status.none")
    : registration.status === "revoked"
      ? t("status.revoked")
      : t("status.active");

  return (
    <>
      <SectionCard title={t("panelTitle")} description={t("panelDescription")}>
        <Badge {...appWizardMetaBadgeProps} className="mb-4">
          {t("previewBadge")}
        </Badge>
        <div className="space-y-3">
          <KeyValueRow label={t("authMethod")} value={authMethodLabel} />
          <KeyValueRow label={t("deploymentName")} value={deploymentName} />
          <KeyValueRow label={t("deploymentId")} value={deploymentId} />
          <KeyValueRow label={t("credentialStatus")} value={statusLabel} />
          {registration?.lastGeneratedAt ? (
            <KeyValueRow
              label={t("lastGenerated")}
              value={format.dateTime(new Date(registration.lastGeneratedAt), {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            />
          ) : null}
          {registration?.status === "active" ? (
            <KeyValueRow label={t("fingerprint")} value={registration.fingerprint} />
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="brand"
            size="sm"
            className={appCompactPrimaryButtonClass}
            disabled={busy}
            onClick={() => void handleGenerate()}
          >
            {hasActiveKey ? t("regenerate") : t("generate")}
          </Button>
          {hasActiveKey ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appCompactOutlineButtonClass}
              onClick={handleRevoke}
            >
              {t("revoke")}
            </Button>
          ) : null}
        </div>
        <p className="mt-3 text-muted-foreground-xs">{t("securityNote")}</p>
      </SectionCard>
      <DemoApiKeyCreatedDialog
        secret={revealSecret}
        onClose={() => setRevealSecret(null)}
      />
    </>
  );
}