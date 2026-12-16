# ML Service — implementation and verification

## Reused components and catalogs

| ML Service field | Source |
|------------------|--------|
| Compartment | `src/components/main/compute/lib/compartments.ts` → `listComputeCompartments()` / `SEED_PROJECTS` |
| Training environments | `src/components/main/ai-models/notebooks/mock/catalog.ts` → `NOTEBOOK_ENVIRONMENTS` via `lib/catalog-adapters.ts` |
| Environment UI cards / drawer | `environment-card.tsx`, `environment-catalog-sheet.tsx` (Notebook create) |
| GPU / VM shapes | `src/components/main/compute/catalog/compute-shapes.ts` → `COMPUTE_SHAPES` |
| File systems | `src/components/main/storage/file-systems/mock/seed.ts` → `SEED_FILE_SYSTEMS` |
| Pricing estimate | `GPU_OFFERINGS.demoHourlyPrice` via `lib/pricing.ts` (no fabricated zero rates) |
| Wizard shell | `WizardSummaryAside`, `useWizardAccordionStepNavigation`, vertical stepper pattern from Notebook create |

## Adapters

- `lib/catalog-adapters.ts` — read-only filters on notebook environments, compute shapes, file systems.
- `lib/compatibility.ts` — step validation without mutating source catalogs.
- `lib/migrate-job-record.ts` — upgrades legacy `workspace` string rows to `compartmentId` + full `config`.

## Routes

- `/infrastructure/ml-service` — listing
- `/infrastructure/ml-service/create` — five-step wizard
- `/infrastructure/ml-service/[jobId]` — details tabs (`?tab=metrics`, `logs`, …)

## Job state (demo)

`draft` → `queued` → `preparing` → `running` → `completed` / `failed` / `stopped` / `cancelled`

Create flow simulates seven progress stages (`lib/create-job-stages.ts`).

## Limitations

- No real training, provisioning, Git clone, uploads, or billing.
- Metrics/logs/artifacts/evaluation are deterministic fixtures (`lib/job-demo-data.ts`).
- CPU compute uses `platform-managed-cpu` placeholder when no CPU shapes exist in the shared catalog.

## Verification checklist (manual)

1. Listing stats reflect store counts.
2. Create wizard: five steps, draft save, review terms, single job on submit.
3. Seed jobs retain names/status with extended metadata.
4. Details tabs load per job id; metrics chart on completed/running jobs.
5. Clone prefills create wizard from listing or details.
6. GPU / Notebook / Compute wizards unchanged.