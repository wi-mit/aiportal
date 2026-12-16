# Managed AI — User flow & journey (full detail)

Documentation for the **Managed AI** early-access experience in Tech National Hypercloud. Implementation lives under `src/app/[locale]/(admin)/(main)/ai-models/managed-ai` and `src/components/main/ai-models/managed-ai`.

**URL convention:** All paths below are **suffix only**. Prepend `/{locale}` (e.g. `/en/ai-models/managed-ai`). Locales configured in `src/i18n/routing.ts` (`localePrefix: "always"`).

---

## Purpose

Managed AI guides an enterprise user from a **Git repository** containing **workload definition files (WDF)** and **data source definition files (DSDF)** through:

1. **Scan** — connect and parse the repo  
2. **Discover** — register workloads and data sources  
3. **Ingest** — load serving assets for a scenario  
4. **Profile** — run SLA-oriented load tests  
5. **Deploy** — expose a demo endpoint  
6. **Report / Optimize** — review outcomes and iterate datasets  

This is **demo-grade UX**: state persists in the browser (`localStorage` key `managed-ai:v3:state`); timelines and API calls are simulated.

---

## How users arrive

| Entry | Route | Notes |
|--------|--------|--------|
| **Sidebar → AI Models → Managed AI** | `/ai-models/managed-ai` | Primary hub |
| **Hero CTA on hub** | `/ai-models/managed-ai/scan` | “Scan repository” |
| **Continue card / empty states** | `/ai-models/managed-ai/scan` or workload/reports URLs | Journey-driven |
| **Workload detail wayfinding** | Hub tabs via `?tab=` | Quick links |

Sidebar item: `managedAi` → `/ai-models/managed-ai` in `src/layout/app-layout/sidebar/data.tsx`.

---

## Route map

```
/ai-models/managed-ai
  → Hub (tabs via ?tab=)

/ai-models/managed-ai/scan
  → Dedicated scan page (repository form + progress + result)

/ai-models/managed-ai/workloads/[workloadId]
  → Workload detail (WDF, scenarios, lifecycle actions)

/ai-models/managed-ai/profiling/[runId]
  → Profiling run detail

/ai-models/managed-ai/reports/[workloadId]
  → Report view for a workload

/ai-models/managed-ai/optimize/[workloadId]
  → Optimize / dataset iteration for a workload
```

### Hub tab query (`?tab=`)

| `tab` value | Hub section | Primary UI |
|-------------|-------------|------------|
| `workloads` (default) | Workloads | Repository cards + workload tables |
| `dataSources` | Data sources | DSDF-discovered connections |
| `deployments` | Deployments | Running/provisioned endpoints |
| `profiling` | Profiling | Profiling results table |
| `reports` | Reports | Workload list → report pages |
| `optimize` | Optimize | Workload list → optimize pages |

Tab state is client-side (`router.replace`); deep-link example: `/en/ai-models/managed-ai?tab=profiling`.

---

## End-to-end journey (conceptual)

```mermaid
flowchart LR
  scan[Scan_repo]
  discover[Discover_WDF_DSDF]
  ingest[Ingest_scenario]
  profile[Profile_SLA]
  deploy[Deploy_endpoint]
  report[Report_and_optimize]

  scan --> discover
  discover --> ingest
  ingest --> profile
  profile --> deploy
  deploy --> report
  report -.->|reingest_reprofile| ingest
```

### Workflow strip (UI)

The hub and each workload detail show a **workflow strip** (`ManagedAiWorkflowStrip`) whose steps match `src/components/main/ai-models/managed-ai/lib/journey-state.ts`:

| Step ID | Hub label (i18n `hub.workflow.steps.*`) | “Done” when |
|---------|----------------------------------------|-------------|
| `scan` | Scan | At least one repository exists |
| `discover` | Discover | At least one workload exists |
| `ingest` | Ingest | Any scenario `ingestion.status === "succeeded"` |
| `profile` | Profile | Any scenario `profiling.status === "succeeded"` |
| `deploy` | Deploy | Any scenario `deployment.status === "succeeded"` |
| `report` | Report | Same as deploy (report unlocked after deploy) |

**Workload detail** uses `variant="workload"`: strip shows only **ingest → profile → deploy → report** (scan/discover implied).

Step pills: `complete` (check), `current` (first incomplete), `upcoming`.

---

## Phase 1 — Hub landing

**Page:** `ManagedAiPage` — `src/components/main/ai-models/managed-ai/index.tsx`  
**Route:** `/ai-models/managed-ai`

### Layout (top to bottom)

1. **Page hero** — title, subtitle, primary CTA **Scan repository** → `/scan`.
2. **Workflow strip** — journey progress (counts from store).
3. **Continue card** — next recommended action (`pickContinueAction` in `journey-state.ts`).
4. **KPI row** (four metrics) — clickable; switches hub tab:
   - Workloads (total / ingested)
   - Data sources (connected / total)
   - Deployments (running endpoints count)
   - Running (in-flight ingestion/profiling/deployment)
5. **Line tabs** — six hub tabs + tab hint copy.
6. **Demo disclaimer** footer note.

### Continue card logic

`pickContinueAction(workloads, hasRepositories)` returns:

| Condition | Action kind | Primary link |
|-----------|-------------|--------------|
| No repositories | `scan` | `/ai-models/managed-ai/scan` |
| Repositories but no workloads | `scan` | `/scan` |
| Scenario needs ingestion | `ingest` | Workload detail |
| Ingested, needs profiling | `profile` | Workload detail |
| Profiled, needs deployment | `deploy` | Workload detail |
| Deployed | `view_report` | `/reports/{workloadId}` |
| Otherwise | `open_workload` | Latest updated workload |

Secondary **Open workload** outline button when a workload context exists.

---

## Phase 2 — Scan repository

**Page:** `ManagedAiScanPage` + `ScanForm`  
**Route:** `/ai-models/managed-ai/scan`

### Form fields

| Field | Purpose |
|-------|---------|
| Repository URL | HTTPS/HTTP Git URL (validated via `isValidRepositoryUrl`) |
| Branch | Default `main` |
| Path | Monorepo subdirectory for manifests |
| Access token | Optional (demo; not stored as raw secret in state) |
| Compartment | Compute compartment for the repository record |

Demo prefill: `scan-demo-defaults.ts` (customer demo email/repo patterns).

### Submit flow

1. **Phase `form`** — user edits fields, clicks scan.
2. **Phase `scanning`** — `ProvisioningTimeline` advances through stages (`scan-stage-ids.ts`):
   - `clone`
   - `parse-wdf`
   - `discover-workloads`  
   (~1s per stage; total scan simulation ~3.2s in store `DURATION.scan`)
3. **Store** — `scanRepository(input)` in `lib/scan.ts`:
   - Upserts `ManagedAiRepository`
   - Creates/updates `ManagedAiWorkload` per template in repo path
   - Creates/updates `ManagedAiDataSource` with `dsdfPath`
   - Builds default **WDF** editable section via `buildDefaultWdfEditable`
   - **Re-scan** same URL preserves lifecycle + WDF edits (`existingWorkloads`)
4. **Phase `success`** — `ScanResultCard` shows counts (workloads, data sources); user stays on page until:
   - **View workloads** → hub `?tab=workloads` (no auto-redirect until button click)

### Breadcrumbs

Home → Managed AI (hub) → Scan

---

## Phase 3 — Discover (hub Workloads tab)

**Component:** `RepositoryList` — `workloads/repository-list.tsx`  
**Route:** `/ai-models/managed-ai?tab=workloads`

### Empty state

No repositories → empty message + **Scan repository** CTA (`ManagedAiEmptyScanAction`).

### Per repository card

- Metadata: URL, branch, path, compartment, commit, scanned time, data source count
- **Re-scan** — `rescanRepository(id)` (same preservation rules as initial scan)
- **Remove** — confirm dialog; deletes repo-linked workloads/data sources from demo state
- **Workloads table** per repo: name, version, validation badge, lifecycle chips (ingested / profiled / deployed), **Open** → workload detail

### Data sources tab

**Component:** `DataSourcesTable`  
Discoveries from scan; each row references **DSDF path** in repo. Copy explains refresh on every scan.

---

## Phase 4 — Workload detail (operational center)

**Page:** `ManagedAiWorkloadDetail`  
**Route:** `/ai-models/managed-ai/workloads/[workloadId]`

### Header

- Breadcrumbs: Home → Managed AI → Workloads tab → workload name
- **Version selector** — `selectWorkloadVersion`; switches among `workload.versions`

### Wayfinding

- **Workload workflow strip** (4 steps)
- **Hub links** — workloads, profiling, deployments, reports tabs (`ManagedAiHubWayfinding`)

### Overview card

Repository metadata, WDF path, linked data sources, validation status, tags (parsed from WDF), **View / edit WDF** → wide sheet dialog (`wdf-dialog.tsx`):
- Locked manifest header (derived)
- Editable YAML body; tags maintained in editable section
- **Save** simulates git commit (`saveWdf` → `CommitResult` with sha/branch)

### Scenarios (per workload)

Each workload has one or more **scenarios** (`native` vs `alternate`) from `WORKLOAD_TEMPLATES` in `lib/templates.ts` (e.g. Youtube Analyst, LLM Auditor).

Three **lifecycle columns** (`LifecycleStageCard`):

#### Ingestion

- Actions: **Ingest** / **Re-ingest** / in-progress disabled
- Store: `startIngestion` → queued → running (~2.2s) → succeeded

#### Profiling

- Requires ingestion succeeded
- **Profile** opens confirm dialog (warns if endpoints already running)
- `startProfiling` → queued → running (~4.2s) → succeeded + SLA **pass/fail** verdict
- **View results** → `/profiling/{profilingRunId}`

#### Deployment

- Requires profiling succeeded (SLA fail shows hint; deploy still available per copy)
- **Deploy** / **Redeploy** → creates/updates `ManagedAiEndpoint`, demo URL on card
- After deploy: **View report**, **Optimize**

Status values: `none` | `queued` | `running` | `succeeded` | `failed`.

---

## Phase 5 — Satellite pages

### Profiling run detail

**Route:** `/ai-models/managed-ai/profiling/[runId]`  
**Component:** `profiling/details/index.tsx`  
Shows run metadata, verdict, request stats. **Artifact wayfinding:** back to workload, view on hub (profiling tab).

### Reports

**Route:** `/ai-models/managed-ai/reports/[workloadId]`  
**Component:** `reports/details/index.tsx`  
Post-deploy reporting; dataset selection tied to store `selectedDatasets` / `extraDatasets`. Hub tab **Reports** lists workloads with links here.

### Optimize

**Route:** `/ai-models/managed-ai/optimize/[workloadId]`  
**Component:** `optimize/details/index.tsx`  
Adjust profile datasets (`addProfileDataset`, `applyDataset`); can feed back into report narrative. Hub tab **Optimize**.

### Deployments tab (hub)

**Component:** `deployments/endpoints-table.tsx`  
Lists `ManagedAiEndpoint` records: status, URL, interaction count (`recordInteraction` simulates billable API calls).

### Profiling tab (hub)

**Component:** `profiling/profiling-results-table.tsx`  
All profiling runs across workloads.

---

## State & persistence

| Concern | Implementation |
|---------|----------------|
| Provider | `ManagedAiProvider` in `managed-ai/layout.tsx` |
| Store hook | `useManagedAiStore()` |
| Persistence | `localStorage` `managed-ai:v3:state` |
| Hydration | `hydrated` flag; pages show `AiPageLoading` until ready |
| Reload behavior | In-flight `running`/`queued` normalized on load (ingestion → success; profile/deploy → reset) |

### Core entities (`lib/types.ts`)

- `ManagedAiRepository` — Git connection + scan metadata  
- `ManagedAiWorkload` — WDF path, versions, scenarios, `wdfEditable`  
- `ManagedAiScenario` — ingestion / profiling / deployment stages  
- `ManagedAiDataSource` — DSDF-backed connection  
- `ManagedAiEndpoint` — deployed scenario endpoint  
- `ManagedAiProfilingRun` — profile run record  

---

## Artifacts: WDF & DSDF (demo model)

| Artifact | Role in UX |
|----------|------------|
| **WDF** | Workload definition; scanned path shown on workload; editable in sheet; tags in editable YAML |
| **DSDF** | Data source definition; path on data source rows; refreshed each scan |

Templates for mock discovery: `lib/templates.ts` (`WORKLOAD_TEMPLATES`, `DATA_SOURCE_TEMPLATES`). Scan copy references parsing WDF manifests and registering workloads.

**TDF (target definition files):** Not implemented as a separate artifact in this demo; deployment targets are implied by scenario deployment stage and endpoint URL.

---

## i18n

Namespace: `aiModels.managedAi` (+ nested `scan`, `hub`, `detail`, `repositories`, `wayfinding`, `wdf`, etc.) in `src/messages/en.json`, `ar.json`, `es.json`, `de.json`.

RTL: layout uses logical properties app-wide; Managed AI follows shared patterns.

---

## Relationship to other AI Models areas

| Area | Relationship |
|------|----------------|
| **Model catalog / MaaS deploy** | Separate NHAI model deploy wizard; Managed AI does not create `ModelDeploymentRecord` |
| **Model Serving harness** | Separate PaaS harness path; Managed AI endpoints are `ManagedAiEndpoint` demo rows |
| **Playground** | Independent simulated chat; not wired to Managed AI endpoints |
| **Budgets / API keys** | Org-level controls; cross-linked in other wizards, not on Managed AI hub today |

---

## Suggested happy-path walkthrough (QA)

1. Open `/en/ai-models/managed-ai` — confirm workflow strip at **Scan**, continue card → scan.  
2. `/scan` — submit demo URL — watch timeline — read result — **View workloads**.  
3. Hub workloads tab — open a workload — **Ingest** native scenario.  
4. **Profile** — confirm dialog — wait for completion — **View results**.  
5. **Deploy** — note endpoint URL — hub deployments tab shows endpoint.  
6. **View report** / **Optimize** — use artifact wayfinding back to workload and hub.  
7. Re-scan repository — confirm workload lifecycle and WDF edits preserved.  
8. Remove repository — confirm empty state → scan CTA.

---

## Key source files (maintainers)

| Area | Path |
|------|------|
| Hub | `components/main/ai-models/managed-ai/index.tsx` |
| Journey logic | `components/main/ai-models/managed-ai/lib/journey-state.ts` |
| Scan | `components/main/ai-models/managed-ai/scan/*`, `lib/scan.ts` |
| Store | `components/main/ai-models/managed-ai/hooks/use-managed-ai-store.tsx` |
| Workload detail | `components/main/ai-models/managed-ai/workloads/detail/index.tsx` |
| WDF editor | `workloads/detail/wdf-dialog.tsx`, `lib/wdf.ts` |
| Routes | `app/[locale]/(admin)/(main)/ai-models/managed-ai/**/page.tsx` |

---

## Known demo limitations

- No live Git, HAPP, or 7SG backend; scan/provision durations are fixed timers.  
- No real inference; endpoint URLs and interaction counts are illustrative.  
- Profiling verdict is deterministically mocked (`profiling-details.ts`).  
- Single-browser `localStorage` state (not shared across devices or users).  
- Header marketing link for “Managed AI” in older docs may still point at playground; sidebar **Managed AI** item is authoritative for this journey.