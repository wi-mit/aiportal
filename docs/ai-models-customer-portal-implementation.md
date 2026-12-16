# AI Models Customer Portal — Implementation Summary

Frontend-only mock implementation aligned with the CURSOR restructuring prompt. **Build:** `npm run build` passes.

## Routes added

| Route | Purpose |
|-------|---------|
| `/ai-models/my-models` | Customer-owned model registry |
| `/ai-models/my-models/create` | 3-step Add Model wizard |
| `/ai-models/my-models/[modelId]/edit` | Edit customer model |

## Routes updated (behavior)

| Route | Change |
|-------|--------|
| `/ai-models/usage` | **AI Overview** dashboard (widgets + customize) |
| `/ai-models/deployments/create` | 5-step wizard (incl. rate limits + API key in endpoint step) |
| `/ai-models/[modelId]` | Edit action for customer-owned models |

Legacy routes **unchanged and still linked**: `/ai-models/endpoints`, `/api-keys`, `/budgets`.

## Files created (high level)

```
src/components/main/ai-models/lib/
  customer-model-types.ts, customer-model-adapters.ts, model-registry.ts
  rate-limit-types.ts, activity-log.ts, dashboard-widgets.ts

src/components/main/ai-models/mock/seed-customer-models.ts

src/components/main/ai-models/overview/
  ai-overview-dashboard.tsx, customize-dashboard-menu.tsx, overview-data.ts

src/components/main/ai-models/customer-models/
  my-models-listing.tsx, register-model-wizard.tsx, edit-model-page.tsx, customer-model-form-steps.tsx

src/components/main/ai-models/deployments/create/steps/rate-limiting-step.tsx

src/app/[locale]/(admin)/(main)/ai-models/my-models/...
```

## Files modified (high level)

- `use-ai-deployments-store.tsx` — customer models, activity log, rate-limit policies, dashboard widget prefs (localStorage)
- `deployments/lib/schema.ts` — display name, API key setup, rate limit rules; project hidden (default `org-default`)
- `deployments/mock/types.ts` — deployment metadata extensions
- `deployments/lib/storage.ts` — new storage keys
- Deployment wizard steps + `deployment-wizard.tsx`
- `usage/index.tsx` — re-exports overview
- `sidebar/data.tsx`, `lib/routes.ts`, `lib/model-helpers.ts`, `details/index.tsx`
- `src/messages/en.json` — `aiModels.overview`, `myModels`, `rateLimits` keys

## Shared data (mock)

- **CustomerModelRecord** — org-scoped registration (status lifecycle)
- **DeploymentRateLimitPolicy** — rules per deployment (API_KEY / USER / ORG / TIER)
- **AiActivityEvent** — recent activity feed
- **DashboardWidgetVisibility** — `ai-models:dashboard-widget-prefs`

Relationships preserved: **Model → Deployment → Endpoint + API key + rate policy** on provisioning success.

## Validation

- Zod on deployment wizard (per-step `trigger` on Next/Launch)
- Customer model registration schema in register wizard
- Rate-limit fields when toggles enabled
- API key name required when mode = generate

## Dashboard customization

- **Customize Dashboard** popover on AI Overview
- All 11 widgets **on by default**
- Persisted in localStorage per browser (mock user/org)

## Known limitations

- No real API, provisioning, rate enforcement, or billing
- i18n added for **en** only in new areas
- Sidebar still lists Endpoints / API Keys / Budgets separately (advanced management); grouping into single “Access & API Keys” not done
- Deployment details tabs partially enhanced; full 7-tab management screen may need follow-up polish
- Lucide icons: project uses `@/icons` barrel (not `lucide-react` package)

## Future backend hooks

- Replace `AI_MODEL_CATALOG` + `customerModels` with tenant API
- Persist models/deployments/policies server-side
- Real API key issuance (one-time secret, no localStorage secrets)
- Rate-limit CRD/gateway sync from `DeploymentRateLimitPolicy`
- Dashboard metrics from telemetry pipeline (date-range queries)