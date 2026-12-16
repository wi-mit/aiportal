"use client";

import KeyValueRow from "@/components/common/key-value-row";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  buildApiCodeExample,
  EXAMPLE_CHAT_RESPONSE,
  getApiEndpoint,
  type ApiCodeLanguage,
} from "../lib/api-examples";
import type { AiModel } from "../mock/types";
import ApiCodeExample from "./api-code-example";

interface SharedApiAccessPanelProps {
  model: AiModel;
  className?: string;
  headingId?: string;
  /** Flat layout for drawers; hides duplicate chrome when embedded in a sheet. */
  variant?: "default" | "embedded";
  /** Stack metadata label above value (better in narrow panels). */
  metadataLayout?: "inline" | "stacked";
}

const LANGS: ApiCodeLanguage[] = ["curl", "javascript", "python"];

interface MetadataField {
  id: string;
  label: string;
  value: string;
  mono?: boolean;
}

function EmbeddedApiMetadata({ fields }: { fields: MetadataField[] }) {
  return (
    <dl className="app-surface-card divide-y divide-gray-200 dark:divide-gray-800">
      {fields.map((field) => (
        <div key={field.id} className="px-4 py-3.5">
          <dt className="text-xs font-medium text-muted-foreground-sm">{field.label}</dt>
          <dd
            className={cn(
              "mt-1 text-sm font-semibold text-gray-800 dark:text-white/90",
              field.mono &&
                "font-mono text-xs font-normal leading-5 break-all text-gray-700 dark:text-gray-200",
            )}
          >
            {field.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function SharedApiAccessPanel({
  model,
  className,
  headingId = "shared-api-access-heading",
  variant = "default",
  metadataLayout = "inline",
}: SharedApiAccessPanelProps) {
  const t = useTranslations("aiModels.apiAccess");
  const [lang, setLang] = useState<ApiCodeLanguage>("curl");

  const code = useMemo(() => buildApiCodeExample(model, lang), [model, lang]);
  const stacked = metadataLayout === "stacked";
  const embedded = variant === "embedded";

  const rowClass = stacked ? "flex-col items-stretch gap-1" : undefined;
  const endpointValueClass = stacked
    ? "text-start font-mono text-xs font-normal text-gray-700 break-all dark:text-gray-200"
    : "max-w-[58%] break-all text-end font-mono text-xs font-normal text-gray-700 dark:text-gray-200";

  const metadataFields: MetadataField[] = [
    { id: "name", label: t("modelName"), value: model.name },
    { id: "id", label: t("modelId"), value: model.id, mono: true },
    { id: "endpoint", label: t("endpoint"), value: getApiEndpoint(model), mono: true },
    { id: "auth", label: t("authMethod"), value: t("bearerPlaceholder"), mono: true },
    {
      id: "type",
      label: t("requestType"),
      value: t(`requestTypes.${model.apiInterface}`),
    },
  ];

  const codeSection = (
  <div className="min-w-0 w-full space-y-4">
      <Tabs
        value={lang}
        onValueChange={(v) => setLang(v as ApiCodeLanguage)}
        className="w-full min-w-0 gap-3"
      >
        <TabsList
          variant={embedded ? "line" : "default"}
          className={cn(embedded ? "h-auto w-full" : "h-9 w-full justify-start")}
        >
          {LANGS.map((item) => (
            <TabsTrigger key={item} value={item} className="text-xs">
              {t(`languages.${item}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={lang} className="mt-0 w-full min-w-0 flex-none">
          <ApiCodeExample code={code} language={lang} className="w-full min-w-0" />
        </TabsContent>
      </Tabs>

      <div>
        <p className="mb-2 text-sm font-semibold text-brand-emphasis">{t("exampleResponse")}</p>
        <ApiCodeExample
          code={EXAMPLE_CHAT_RESPONSE}
          language="javascript"
          className="w-full min-w-0 opacity-90"
        />
      </div>
    </div>
  );

  if (embedded) {
    return (
      <div className={cn("flex min-w-0 flex-col gap-6", className)}>
        <section className="space-y-3">
          <h4 className="text-sm font-semibold text-brand-emphasis">
            {t("embedded.requestDetails")}
          </h4>
          <EmbeddedApiMetadata fields={metadataFields} />
          <p className="rounded-md border border-brand-cyan-200 bg-brand-cyan-50 px-3 py-2.5 text-xs leading-5 text-brand-cyan-800 dark:border-brand-cyan-500/30 dark:bg-brand-cyan-500/10 dark:text-brand-cyan-200">
            {t("previewNotice")}
          </p>
        </section>

        <section className="space-y-3">
          <h4 className="text-sm font-semibold text-brand-emphasis">
            {t("embedded.requestSamples")}
          </h4>
          {codeSection}
        </section>

        <footer className="flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
          <p className="text-muted-foreground-xs">{t("exampleUsageHint")}</p>
          <Button
            variant="brandOutline"
            size="sm"
            className="h-9 w-full sm:w-auto"
            nativeButton={false}
            render={<Link href="/ai-models/api-keys" />}
          >
            {t("apiKeysLink")}
          </Button>
        </footer>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
        <h3 id={headingId} className="text-lg font-semibold text-brand-emphasis">
          {t("title")}
        </h3>
        <p className="mt-1 text-muted-foreground-sm">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 p-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0 space-y-3">
          <KeyValueRow label={t("modelName")} value={model.name} className={rowClass} />
          <KeyValueRow label={t("modelId")} value={model.id} className={rowClass} />
          <KeyValueRow
            label={t("endpoint")}
            value={getApiEndpoint(model)}
            className={rowClass}
            valueClassName={endpointValueClass}
          />
          <KeyValueRow
            label={t("authMethod")}
            value={t("bearerPlaceholder")}
            className={rowClass}
          />
          <KeyValueRow
            label={t("requestType")}
            value={t(`requestTypes.${model.apiInterface}`)}
            className={rowClass}
          />
          <p className="pt-1 text-xs text-brand-cyan-700 dark:text-brand-cyan-300">
            {t("previewNotice")}
          </p>
        </div>

        {codeSection}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
        <p className="text-muted-foreground-xs">{t("exampleUsageHint")}</p>
        <Link
          href="/ai-models/api-keys"
          className={cn(buttonVariants({ variant: "brandOutline", size: "sm" }), "h-9")}
        >
          {t("apiKeysLink")}
        </Link>
      </div>
    </div>
  );
}