# Model Service & Agentic Harness — demo verification

Manual checklist for the unified playground and demo API key flows.

## Model Service

| Step | Route | Check |
|------|--------|--------|
| 1 | `/en/ai-models/deployments` | Listing and summary cards load |
| 2 | `/en/ai-models/deployments/mdl-dep-seed-chat` | Overview shows correct seed deployment |
| 3 | `?tab=api-access` | Generate demo key → one-time modal → fingerprint only after close |
| 4 | `?tab=playground` | Paste key → Validate → chat unlocks |
| 5 | Playground | Wrong / other-deployment / revoked keys rejected |
| 6 | Playground | GPU example prompt returns simulated response; stats show demo disclaimer |
| 7 | `?tab=activity` | Demo key + test events appear |
| 8 | `?tab=monitoring` | Existing charts unchanged |

## Agentic Harness

| Step | Route | Check |
|------|--------|--------|
| 1 | `/en/ai-models/agentic-harness` | Summary cards + table (ID under name, created at) |
| 2 | `/en/ai-models/agentic-harness/har-dep-seed-chat` | Six tabs: Overview, Models, Playground, API Access, Monitoring, Activity |
| 3 | `?tab=api-access` | Demo API key flow (API-key auth only) |
| 4 | `?tab=playground` | Chat harness uses shared `ChatPlayground`; voice/coding show capability UI |
| 5 | Actions menu | Playground / API Access / Monitoring deep links with correct ID |
| 6 | `?tab=monitoring` | Demo KPIs and charts |
| 7 | `?tab=activity` | Lifecycle + demo events |

## Security (demo)

- Raw keys are **not** stored in `localStorage` (only SHA-256 hash + fingerprint).
- Keys are **not** placed in URL query strings.
- Prefix `gitex_aiportal_` required for validation.
- Regenerate replaces registration; revoke rejects validation.

## Out of scope (unchanged)

- Deploy Model wizard (`/ai-models/deployments/create`)
- Deploy Harness wizard (`/ai-models/agentic-harness/create`)
- Managed AI, GPU, Compute, Notebook flows

## Build

```bash
npm run build
```