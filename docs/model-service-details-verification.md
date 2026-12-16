# Model Service — deployment details verification

Frontend demo scope for **My Model Deployments → Details** (post-deploy journey). The **Create Model Deployment wizard was not modified**.

## What is simulated

| Area | Demo behavior |
|------|----------------|
| **Test Model** | Deterministic mock replies; streaming/batch UI only; **Demo Simulation** badge |
| **Monitoring** | Seeded series from `monitoringSeed`; refresh re-slices demo data; **Demo Metrics** badge |
| **API Access** | Illustrative URLs; `YOUR_API_KEY` in examples; metrics vs inference separated |
| **Lifecycle** | Start/stop/restart/delete update `localStorage` via `useAiDeploymentsStore`; transitional statuses are timed UI |
| **Activity** | Events stored on deployment + merged org activity log; no duplicate synthesis on refresh |
| **Approval flows** | Stop/delete still use existing request-approval pattern where configured |

## Shared source of truth

- `useAiDeploymentsStore` — `deployments`, `endpoints`, `apiKeys`, `activityLog`
- Route: `/ai-models/deployments/[id]?tab=overview|test|api-access|monitoring|activity`
- Listing row actions use **deployment `id`**, not display name

## Key files

| Purpose | Path |
|---------|------|
| Details shell + tabs | `src/components/main/ai-models/deployments/details/index.tsx` |
| Header actions | `details/deployment-action-toolbar.tsx` |
| Test simulator | `lib/deployment-test-simulator.ts` |
| Monitoring fixtures | `lib/deployment-monitoring-telemetry.ts` |
| Events | `lib/deployment-lifecycle-events.ts` |
| Endpoints helpers | `lib/deployment-endpoints.ts` |
| Lifecycle hook | `hooks/use-deployment-lifecycle.ts` |
| Listing actions | `listing/deployments-table.tsx` |

## Reused components

- `DashboardPageHero`, `SectionCard`, `DetailPairGrid`, `Tabs`, `MetricSummaryCard` (GPU)
- `SharedApiAccessPanel` patterns via `api-code-example`, `buildApiCodeExample`
- `ServiceRestartFlowDialogs`, `RequestApprovalSubmitDialog`, `DeploymentStatusBadge`
- ApexCharts (same dynamic import pattern as GPU monitoring)

## Manual verification checklist

1. Listing: View Details → correct deployment overview.
2. Listing: Test Model → `?tab=test` for that id.
3. Listing: API Endpoint → `?tab=api-access`.
4. Details: Test prompt examples + custom prompts return distinct simulated text.
5. Details: Copy endpoint toast; API examples use placeholders only.
6. Details: Monitoring range + refresh; simulated tests appear in request table when tagged **demo test**.
7. Details: Activity filters; stop/start/restart/delete update status in list and details.
8. Wizard create flow unchanged (smoke: open `/ai-models/deployments/create`).

## Build

- `npm run build` — **passed** (TypeScript + static generation).

## Requires real backend (later)

- Live inference, DNS/TLS verification, GPU telemetry, billing usage
- Persisted secrets rotation, real principal/API key issuance
- Cross-user activity audit and monitoring backends