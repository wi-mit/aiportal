# ML Service — Test & Evaluate verification

## Files changed / added

| Area | Path |
|------|------|
| Details wiring | `src/components/main/infrastructure/ml-service/details/index.tsx` |
| Evaluate UI | `src/components/main/infrastructure/ml-service/details/evaluate/*` |
| Types & fixtures | `src/components/main/infrastructure/ml-service/lib/evaluation-*.ts` |
| Sample images | `public/images/ml-service/eval-samples/*.svg` |
| i18n | `src/messages/en.json` (+ `details.evaluate` merged into `ar.json`, `de.json`, `es.json`) |

## Reused components

- `SectionCard`, `Badge`, `Button`, `Textarea`, `Table`, `Collapsible`
- `appPrimaryButtonClass`, `appCompactOutlineButtonClass`
- `MlJobStatusBadge`
- `useMlJobsStore().appendActivity` for demo activity events
- Brand chart colors in `ClassProbabilityBars` (`@/lib/brand-colors`)
- Playground-style patterns: example chips + textarea (not full Model Service playground)

## Task types supported

| Resolved task | Source | Interactive UI |
|---------------|--------|----------------|
| `image-classification` | Dataset `ds-product-damage-images` or template `tpl-image-classification` | Image sample cards + results |
| `text-classification` | Dataset `ds-support-text` | Text + example chips |
| `fraud-detection` | Dataset `ds-fraud-transactions` | Transaction sample list |
| `text-generation` | Dataset `ds-arabic-corpus` / template `tpl-llm-finetune` | Prompt + base vs fine-tuned demo output |
| `dataset-evaluation` | Embedding eval jobs (`ds-embedding-eval`, job type `evaluation`) | Dataset summary only |
| `unsupported` | No matching dataset/template | Empty state |

Task resolution: `resolveMlEvaluationTask()` in `evaluation-eligibility.ts` (dataset `taskCategory` first, then template).

## Fixture sources

- `evaluation-fixtures.ts` — deterministic samples and dataset-level reports
- Images: bundled SVGs under `public/images/ml-service/eval-samples/`

## Artifact eligibility

- Model artifact from existing `getMlJobArtifacts()` **Model checkpoint** when job status is `completed` or `stopped`.
- Display names mapped in `resolveModelArtifactDisplayName()` (e.g. `vision-finetune-v3` → `model-final-v3`, `fraud-detector-batch` → `fraud-model-v2`).
- Interactive evaluation requires `ready` or `stopped_with_artifact` availability **and** at least one sample matching job dataset/template.

## Sample inputs & expected outputs (examples)

| Sample ID | Job context | Predicted | Confidence | Match |
|-----------|-------------|-----------|------------|-------|
| `img-damaged-package-01` | Image fine-tuning / product damage dataset | Damaged | 94.2% | Yes |
| `img-minor-surface-damage-04` | Same | Normal | 62.5% | No |
| `fraud-txn-demo-003` | `fraud-detector-batch` | Fraud | 87% risk (High) | Yes |
| `llm-support-summary-01` | Arabic LLM fine-tuning dataset | Fine-tuned preferred | — | Demo text pair |

## Test history

- Key: `ml-service:demo-eval-history:v1` in `localStorage` (per job ID, max 25 rows).
- **Clear demo history** control on the table.
- No raw image/base64 stored.

## Activity integration

- On each demo run: `appendActivity(jobId, { type: "demo_evaluation", summary, detail })` on the **current job only**.

## Simulation limitations

- No live inference, uploads do not produce scores.
- Text/LLM prompts must match a fixture exactly (or use example chips).
- Dataset metrics come from predefined reports, not from single-sample runs.
- Failed jobs do not expose interactive evaluation even if naming suggests an artifact.

## Manual verification

1. **vision-finetune-v3** (completed, product damage dataset): Test & Evaluate → select image → **Run Demo Evaluation** → match/mismatch + probability bars → history row → Activity event.
2. **fraud-detector-batch** (completed): fraud transaction samples.
3. **vision-finetune-v2** / **arabic-llm-pretrain** (running): restricted state + View Metrics / Logs.
4. **rag-eval-suite** (completed, embedding): dataset summary collapsible; no interactive panel.
5. **diffusion-finetune** (failed): failed unavailable state.

## Commands

```bash
npm run build
```

Result: **passed** (TypeScript + Next.js production build).