"use client";

import {
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import ApiKeyCreateDialog, {
  type ApiKeyCreateDialogResult,
} from "../api-keys/api-key-create-dialog";
import ApiKeyCreatedDialog, {
  type ApiKeySecretReveal,
} from "../api-keys/shared/api-key-created-dialog";
import ApiKeyStatusBadge from "../api-keys/shared/api-key-status-badge";
import { MOCK_TENANT } from "../deployments/mock/tenant";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import type { AiModel } from "../mock/types";
import {
  PLAYGROUND_DEMO_API_KEY,
} from "./playground-api-access-selector";

const DEFAULT_PROJECT_ID = MOCK_TENANT.projects[0]?.id ?? "GITEX Production";

interface PlaygroundManageApiKeysPanelProps {
  model: AiModel;
  selectedKeyId: string;
  onChangeKey: (keyId: string) => void;
  onRequestClose?: () => void;
}

function isKeyEligibleForModel(
  key: { status: string; allowedModelIds: string[] },
  modelId: string,
) {
  if (key.status !== "active") {
    return false;
  }
  if (key.allowedModelIds.length === 0) {
    return true;
  }
  return key.allowedModelIds.includes(modelId);
}

export default function PlaygroundManageApiKeysPanel({
  model,
  selectedKeyId,
  onChangeKey,
  onRequestClose,
}: PlaygroundManageApiKeysPanelProps) {
  const t = useTranslations("aiModels.playground.apiAccess");
  const tKeys = useTranslations("aiModels.apiKeys");
  const { apiKeys, hydrated, createApiKey } = useAiDeploymentsStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [secretReveal, setSecretReveal] = useState<ApiKeySecretReveal | null>(null);

  const sortedKeys = useMemo(
    () =>
      [...apiKeys].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      ),
    [apiKeys],
  );

  function handleCreate(input: ApiKeyCreateDialogResult) {
    const { record, demoSecret } = createApiKey({
      name: input.name,
      projectId: DEFAULT_PROJECT_ID,
      scope: "project",
      allowedModelIds: [],
      allowedEndpointIds: [],
      expiresAt: input.expiresAt,
      description: input.description || undefined,
    });
    setSecretReveal({
      secret: demoSecret,
      notes: input.description || undefined,
    });
    onChangeKey(record.id);
  }

  function applyKey(keyId: string) {
    onChangeKey(keyId);
    onRequestClose?.();
  }

  if (!hydrated) {
    return (
      <p className="text-sm text-muted-foreground-sm">{t("manageSheetLoading")}</p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          className={appPrimaryButtonClass}
          onClick={() => setCreateOpen(true)}
        >
          <PlusIcon className="size-4" />
          {tKeys("create")}
        </Button>
        <Link
          href="/ai-models/api-keys"
          className="text-xs font-medium text-brand-500 hover:underline"
        >
          {t("manageSheetFullPage")}
        </Link>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground-sm">
          {t("manageSheetSession")}
        </p>
        <button
          type="button"
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-start text-sm transition-colors",
            selectedKeyId === PLAYGROUND_DEMO_API_KEY
              ? "border-brand-500 bg-brand-50 dark:border-brand-500 dark:bg-brand-500/10"
              : "border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/5",
          )}
          onClick={() => applyKey(PLAYGROUND_DEMO_API_KEY)}
        >
          <span className="font-medium text-gray-800 dark:text-white/90">{t("demoMode")}</span>
          {selectedKeyId === PLAYGROUND_DEMO_API_KEY ? (
            <span className="text-xs text-brand-emphasis">{t("manageSheetActive")}</span>
          ) : null}
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground-sm">
          {t("manageSheetYourKeys")}
        </p>
        {sortedKeys.length === 0 ? (
          <p className="rounded-md border border-dashed border-gray-200 px-3 py-4 text-sm text-muted-foreground-sm dark:border-gray-700">
            {tKeys("empty")}
          </p>
        ) : (
          <ul className="space-y-2">
            {sortedKeys.map((key) => {
              const eligible = isKeyEligibleForModel(key, model.id);
              const isActive = selectedKeyId === key.id;
              return (
                <li
                  key={key.id}
                  className={cn(
                    "rounded-md border px-3 py-2.5",
                    isActive
                      ? "border-brand-500 bg-brand-50 dark:border-brand-500 dark:bg-brand-500/10"
                      : "border-gray-200 dark:border-gray-800",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                        {key.name}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground-sm">
                        {key.maskedKey}
                      </p>
                      {!eligible && key.status === "active" ? (
                        <p className="mt-1 text-xs text-brand-purple-600 dark:text-brand-purple-400">
                          {t("manageSheetNotEligible")}
                        </p>
                      ) : null}
                    </div>
                    <ApiKeyStatusBadge status={key.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className={appOutlineButtonClass}
                      disabled={key.status !== "active" || !eligible}
                      onClick={() => applyKey(key.id)}
                    >
                      {isActive ? t("manageSheetActive") : t("manageSheetUseKey")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ApiKeyCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={handleCreate}
      />
      <ApiKeyCreatedDialog
        reveal={secretReveal}
        onClose={() => setSecretReveal(null)}
      />
    </div>
  );
}