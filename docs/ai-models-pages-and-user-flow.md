# AI Models — Pages & User Flow

Documentation for the **AI Models** area in Tech National Hypercloud (TailAdmin Pro app). App Router files live under `src/app/[locale]/(admin)/(main)/ai-models`. **Public URLs** use a locale prefix: `/en/...` or `/ar/...` (`localePrefix: "always"` in `src/i18n/routing.ts`). Paths below are **suffix only**—prepend `/{locale}` (e.g. `/en/ai-models/deployments`).

---

## How users get here

| Entry | Target | Notes |
|--------|--------|--------|
| **Sidebar → AI Models** | Multiple sub-routes | See menu table below |
| **Header → AI Cloud Services → Models** | `/ai-models` | Model catalog |
| **Header → Model Serving** | `/ai-models/deployments` | Deployments list |
| **Header → Managed AI** | `/ai-models/playground` | Playground |

### Sidebar menu (current)

| Label (EN) | Route | Primary purpose |
|------------|--------|-----------------|
| **Dashboard** | `/ai-models/usage` | Usage trends & metrics (formerly “Usage & Analytics”) |
| **Model Catalog** | `/ai-models` | Browse and filter models |
| **Playground** | `/ai-models/playground` | Try models in the browser (simulated) |
| **My Deployments** | `/ai-models/deployments` | List and manage deployments |
| **API Endpoints** | `/ai-models/endpoints` | Endpoints created from deployments |
| **API Keys** | `/ai-models/api-keys` | Tenant API keys (demo CRUD) |
| **Budgets & Limits** | `/ai-models/budgets` | Monthly budget and spend |

Active states are resolved in `src/layout/app-layout/sidebar/active.ts` and `src/components/main/ai-models/lib/routes.ts`.

---

## Route map

```
/ai-models                          → Model catalog (grid/table)
/ai-models/[modelId]                → Model details (dynamic; not a reserved section slug)
/ai-models/playground               → Playground (?model= optional)
/ai-models/playground?model={id}    → Playground with model pre-selected

/ai-models/deployments              → Deployments listing
/ai-models/deployments/create       → Create deployment wizard (?model= optional)
/ai-models/deployments/[id]         → Deployment details
/ai-models/deployments/[id]/provisioning → Provisioning timeline / status

/ai-models/endpoints                → Endpoints listing
/ai-models/endpoints/[id]           → Endpoint details

/ai-models/api-keys                 → API keys management
/ai-models/usage                    → Dashboard / usage analytics
/ai-models/budgets                  → Budgets & limits
```

**Layout:** `ai-models/layout.tsx` wraps all routes with `AiDeploymentsProvider` so deployments, endpoints, keys, budget, and usage share client state.

---

## Pages (what each screen does)

### 1. Model Catalog — `/ai-models`

- **Component:** `src/components/main/ai-models/catalog/index.tsx`
- **Hero:** Title, breadcrumbs, **Open Playground** CTA
- **Features:** Search/filter (provider, category, availability), grid vs list view, model cards/table
- **Data:** `AI_MODEL_CATALOG` mock (`src/components/main/ai-models/mock/catalog.ts`)
- **Next steps:** Open model detail or playground from toolbar/cards

### 2. Model Details — `/ai-models/[modelId]`

- **Component:** `src/components/main/ai-models/details/index.tsx`
- **Tabs:** Overview, specifications, pricing, API access (shared panel)
- **Actions (when allowed):**
  - **Try in Playground** → `/ai-models/playground?model={id}`
  - **Deploy** → `/ai-models/deployments/create?model={id}`
- **Guards:** `canTryModel` / `canDeployModel` in `lib/model-helpers.ts`

### 3. Playground — `/ai-models/playground`

- **Component:** `src/components/main/ai-models/playground/index.tsx`
- **Model picker** among playground-eligible models
- **Modality UIs:** Chat, vision, image generation, embeddings (switched by model capabilities)
- **Settings sheet:** Temperature, tokens, etc. (`PlaygroundSettings`)
- **Simulated** responses and usage stats; demo banner where applicable
- **Query:** `?model={modelId}` deep-links from catalog/details

### 4. Deployments listing — `/ai-models/deployments`

- **Component:** `src/components/main/ai-models/deployments/listing/index.tsx`
- **Metrics:** Total, running, provisioning, failed
- **Filters:** Search, model, region, status
- **CTA:** **Create Model Deployment** → wizard
- **Table:** Links to detail and provisioning views

### 5. Create deployment — `/ai-models/deployments/create`

- **Component:** `src/components/main/ai-models/deployments/create/deployment-wizard.tsx`
- **Pattern:** Vertical stepper + summary column (aligned with GPU create wizard)
- **Steps (order):**

  | Step ID | Focus |
  |---------|--------|
  | `details` | Name, model, region, description |
  | `compute` | Compute plan, scaling |
  | `endpoint` | Endpoint security / access |
  | `review` | Review and launch |

- **Validation:** Per-step on **Next** / **Launch** via `deploymentWizardSchema` and `stepFieldMap`
- **Draft:** Local persistence via `use-deployment-draft`
- **Preselect:** `?model={id}` from catalog/details
- **Launch:** Creates deployment in store → navigates to provisioning or details

### 6. Deployment details — `/ai-models/deployments/[id]`

- **Component:** `src/components/main/ai-models/deployments/details/index.tsx`
- Status, compute, endpoint summary, links to related endpoint

### 7. Provisioning — `/ai-models/deployments/[id]/provisioning`

- **Component:** `src/components/main/ai-models/deployments/provisioning/index.tsx`
- **Timeline:** Staged progress (`DeploymentProvisioningTimeline`)
- **States:** In progress, failed (retry), complete → running

### 8. API Endpoints — `/ai-models/endpoints`

- **Listing:** `endpoints/listing/index.tsx` — table of endpoints from deployments
- **Details:** `endpoints/details/index.tsx` at `/ai-models/endpoints/[id]`
- **Empty state:** Prompts user to create a deployment first

### 9. API Keys — `/ai-models/api-keys`

- **Component:** `api-keys/index.tsx`
- Create/revoke keys (dialog), scoped to demo tenant (`MOCK_TENANT`)
- Table: `api-keys-table.tsx`

### 10. Dashboard (usage) — `/ai-models/usage`

- **Component:** `usage/index.tsx`
- **Charts:** Requests / tokens over 7d or 30d (ApexCharts)
- **Metrics cards** tied to deployments store and budget snapshot
- **Sidebar label:** Dashboard

### 11. Budgets & limits — `/ai-models/budgets`

- **Component:** `budgets/index.tsx`
- Set monthly budget USD, view utilization bar and alerts (demo)

---

## Primary user flows

### Flow A — Discover and try (no deploy)

```mermaid
flowchart LR
  A["Catalog /ai-models"] --> B["Model details /ai-models/id"]
  A --> C["Playground /ai-models/playground"]
  B --> C
  C --> D["Adjust settings & run simulated prompts"]
```

1. Open **Model Catalog** from sidebar or cloud launcher.
2. Filter/search → open **model details** or **Open Playground** from hero.
3. From details, **Try in Playground** (if model supports it).
4. Iterate in playground; optional API code examples on details/shared panels.

### Flow B — Deploy to production path (demo)

```mermaid
flowchart TD
  A["Catalog or Details"] --> B["Create /deployments/create?model="]
  B --> S1["Details step"]
  S1 --> S2["Compute & scaling"]
  S2 --> S3["Endpoint & security"]
  S3 --> S4["Review"]
  S4 --> L["Launch"]
  L --> P["/deployments/id/provisioning"]
  P --> R["Status: running"]
  R --> E["Endpoints list /ai-models/endpoints"]
  R --> D["Deployment details"]
```

1. Choose model (catalog card, detail page, or deployments **Create**).
2. Complete wizard; optional **Save draft** / **Cancel** from summary column.
3. **Launch** → provisioning timeline until **running**.
4. Endpoint appears in **API Endpoints**; use **API Keys** for client auth (demo).

### Flow C — Operate and govern

```mermaid
flowchart LR
  U["Dashboard /usage"] --> M["Metrics & trends"]
  B["Budgets /budgets"] --> G["Spend vs limit"]
  DEP["Deployments list"] --> U
  DEP --> B
```

1. **Dashboard** for usage trends after deployments exist.
2. **My Deployments** for health, filters, drill-down.
3. **Budgets & Limits** to cap monthly spend (client-side demo state).

### Flow D — Integrate (conceptual)

1. Running deployment → endpoint URL on **Endpoints** / deployment detail.
2. Create **API key** → use snippets from **Shared API access** panels (catalog/details/playground).
3. Monitor usage on **Dashboard**.

---

## Shared state & data (implementation note)

| Concern | Location |
|---------|-----------|
| Deployments, endpoints, keys, budget | `use-ai-deployments-store.tsx` (+ `localStorage` hydration) |
| Catalog / providers | `mock/catalog.ts`, `mock/providers.ts` |
| Compute plans / regions | `deployments/mock/compute-plans.ts` |
| Provisioning simulation | `use-deployment-provisioning.ts` |
| i18n namespace | `aiModels.*` in `src/messages/en.json` (and peers when translated) |

Pages show **AiDemoNoticeBanner** where behavior is simulated, not live cloud API.

---

## Key source files (quick reference)

| Area | App route file | UI entry |
|------|----------------|----------|
| Catalog | `app/.../ai-models/page.tsx` | `catalog/index.tsx` |
| Details | `app/.../ai-models/[modelId]/page.tsx` | `details/index.tsx` |
| Playground | `app/.../ai-models/playground/page.tsx` | `playground/index.tsx` |
| Deployments | `app/.../ai-models/deployments/page.tsx` | `deployments/listing/index.tsx` |
| Create | `app/.../ai-models/deployments/create/page.tsx` | `deployments/create/deployment-wizard.tsx` |
| Provisioning | `app/.../deployments/[id]/provisioning/page.tsx` | `deployments/provisioning/index.tsx` |
| Endpoints | `app/.../ai-models/endpoints/page.tsx` | `endpoints/listing/index.tsx` |
| API Keys | `app/.../ai-models/api-keys/page.tsx` | `api-keys/index.tsx` |
| Usage | `app/.../ai-models/usage/page.tsx` | `usage/index.tsx` |
| Budgets | `app/.../ai-models/budgets/page.tsx` | `budgets/index.tsx` |

---

## Related product surfaces

- **GPU / infrastructure** is separate under `/infrastructure/gpu-instances` but linked from **AI Cloud Services → GPU**.
- **Model Serving** in the header launcher maps to **deployments**, not endpoints alone.
- **Admin** launcher tile → `/profile` (identity/profile), not AI Models settings.

---

*Last updated to match sidebar Dashboard at `/ai-models/usage`, vertical deployment wizard, and AI Cloud Services header launcher.*