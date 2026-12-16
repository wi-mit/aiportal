"use client";

import {
  appPrimaryButtonClass,
  appHeroPrimaryActionClass,
} from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/icons";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { MOCK_TENANT } from "../deployments/mock/tenant";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import AiListEmptyState from "../shared/ai-list-empty-state";
import AiPageLoading from "../shared/ai-page-loading";
import ApiKeysTable from "./api-keys-table";
import ApiKeyCreateDialog, {
  type ApiKeyCreateDialogResult,
} from "./api-key-create-dialog";
import ApiKeyCreatedDialog, {
  type ApiKeySecretReveal,
} from "./shared/api-key-created-dialog";

const DEFAULT_PROJECT_ID = MOCK_TENANT.projects[0]?.id ?? "GITEX Production";

export default function ApiKeysPage() {
  const t = useTranslations("aiModels.apiKeys");
  const { apiKeys, hydrated, createApiKey, revokeApiKey, rotateApiKey } =
    useAiDeploymentsStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [secretReveal, setSecretReveal] = useState<ApiKeySecretReveal | null>(
    null,
  );

  const sortedKeys = useMemo(
    () =>
      [...apiKeys].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      ),
    [apiKeys],
  );

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total: totalFiltered } =
    useListingPagination(sortedKeys);

  if (!hydrated) {
    return <AiPageLoading />;
  }

  function handleCreate(input: ApiKeyCreateDialogResult) {
    const { demoSecret } = createApiKey({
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
  }

  function handleRotate(id: string) {
    const { demoSecret } = rotateApiKey(id);
    setSecretReveal({ secret: demoSecret });
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.catalog"), href: "/ai-models" },
          { label: t("crumbs.apiKeys") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Button
            type="button"
            className={appHeroPrimaryActionClass}
            onClick={() => setCreateOpen(true)}
          >
            <PlusIcon className="size-4" />
            {t("create")}
          </Button>
        }
      />

      {apiKeys.length === 0 ? (
        <AiListEmptyState
          message={t("empty")}
          action={
            <Button
              type="button"
              className={appPrimaryButtonClass}
              onClick={() => setCreateOpen(true)}
            >
              <PlusIcon className="size-4" />
              {t("create")}
            </Button>
          }
        />
      ) : (
        <ApiKeysTable
          rows={pageRows}
          page={page}
          pageSize={pageSize}
          totalFiltered={totalFiltered}
          onPageChange={setPage}
          onPageSizeChange={onPageSizeChange}
          onRotate={handleRotate}
          onRevoke={revokeApiKey}
        />
      )}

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