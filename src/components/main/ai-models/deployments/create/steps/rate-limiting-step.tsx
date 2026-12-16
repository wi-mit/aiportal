"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import type { RateLimitScope } from "../../../lib/rate-limit-types";
import type { DeploymentWizardSchema } from "../../lib/schema";

export default function RateLimitingStep() {
  const t = useTranslations("aiModels.deployments.wizard.rateLimits");
  const { watch, setValue } = useFormContext<DeploymentWizardSchema>();
  const rules = watch("rateLimitRules");

  function updateRule(index: number, patch: Partial<(typeof rules)[number]>) {
    const next = rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule));
    setValue("rateLimitRules", next, { shouldValidate: true });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-300">{t("intro")}</p>
      {rules.map((rule, index) => {
        const labelKey =
          rule.scope === "API_KEY"
            ? "scopes.apiKey"
            : rule.scope === "USER"
              ? "scopes.user"
              : rule.scope === "ORGANIZATION"
                ? "scopes.organization"
                : "scopes.tier";
        const helpKey =
          rule.scope === "API_KEY"
            ? "apiKey"
            : rule.scope === "USER"
              ? "user"
              : rule.scope === "ORGANIZATION"
                ? "organization"
                : "tier";

        return (
          <RateLimitScopeSection key={rule.id} scope={rule.scope}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-gray-800 dark:text-white/90">{t(labelKey)}</p>
                <p className="text-muted-foreground-xs">
                  {t(`scopeHelp.${helpKey}`)}
                </p>
              </div>
              <Switch
                checked={rule.enabled}
                onCheckedChange={(v) => updateRule(index, { enabled: Boolean(v) })}
                aria-label={t(labelKey)}
              />
            </div>
            {rule.enabled ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field className="min-w-0">
                  <FieldLabel>{t("requestsPerMinute")}</FieldLabel>
                  <Input
                    type="number"
                    value={rule.requestsPerMinute ?? ""}
                    onChange={(e) =>
                      updateRule(index, {
                        requestsPerMinute: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </Field>
                <Field className="min-w-0">
                  <FieldLabel>{t("tokensPerMinute")}</FieldLabel>
                  <Input
                    type="number"
                    value={rule.tokensPerMinute ?? ""}
                    onChange={(e) =>
                      updateRule(index, {
                        tokensPerMinute: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </Field>
                <Field className="min-w-0">
                  <FieldLabel>{t("requestsPerDay")}</FieldLabel>
                  <Input
                    type="number"
                    value={rule.requestsPerDay ?? ""}
                    onChange={(e) =>
                      updateRule(index, {
                        requestsPerDay: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                  />
                </Field>
                <Field className="min-w-0">
                  <FieldLabel>{t("maxConcurrent")}</FieldLabel>
                  <Input
                    type="number"
                    value={rule.maxConcurrentRequests ?? ""}
                    onChange={(e) =>
                      updateRule(index, {
                        maxConcurrentRequests: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </Field>
              </div>
            ) : null}
          </RateLimitScopeSection>
        );
      })}
    </div>
  );
}

function RateLimitScopeSection({
  children,
  scope,
}: {
  children: ReactNode;
  scope: RateLimitScope;
}) {
  return (
    <section
      className="rounded-md border border-gray-200 p-4 dark:border-gray-700"
      data-scope={scope}
    >
      {children}
    </section>
  );
}