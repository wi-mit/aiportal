# ML Service — Real inference (Test & Evaluate)

## Files changed (primary)

| Area | Path |
|------|------|
| Task routing | `src/components/main/infrastructure/ml-service/lib/evaluation-task-registry.ts` |
| Support dataset / examples | `src/components/main/infrastructure/ml-service/lib/support-text-examples.ts` |
| Seed job | `src/components/main/infrastructure/ml-service/lib/build-seed-jobs.ts`, `support-classifier-job.ts` |
| Server inference | `src/lib/ml-inference/config.ts`, `classify-support-text.ts`, `support-categories.ts` |
| API routes | `src/app/api/ml-service/inference/status/route.ts`, `jobs/[jobId]/evaluate/route.ts` |
| Evaluate UI | `details/evaluate/text-classification-workspace.tsx`, `text-classification-result-panel.tsx`, `evaluate-workspace.tsx` |
| Client hooks | `use-text-classification-inference.ts`, `use-inference-connection.ts`, `inference-history-storage.ts` |
| i18n | `src/messages/en.json` (`mlService.details.evaluate.*`) |

## Reused components

- `EvaluateContextHeader`, `SectionCard`, `Field`, `Textarea`, `Select`, `Button`, `Badge`, `Collapsible`, `Table` primitives
- `merge-ml-jobs.ts` / `use-ml-jobs-store.tsx` for job list (no duplicate store)
- `evaluation-eligibility.ts` for task + artifact resolution
- Legacy path: `TaskEvalInteractive`, demo fixtures (non–support-text datasets)

## Supported task types (evaluate workspace)

| Task | Workspace | Inference |
|------|-----------|-----------|
| Text classification + `ds-support-text` | `text-classification-live` | Real API via `POST …/evaluate` |
| Text classification (other datasets) | `text-classification-legacy` | Prepared fixtures |
| Text generation / fraud / etc. | Legacy interactive | Prepared fixtures |
| Unsupported | Availability panel | N/A |

Task type is derived from job configuration (template + dataset), not from the job display name.

## API integration

1. Browser calls `GET /api/ml-service/inference/status` → `{ configured: boolean }`.
2. On **Run Inference**, `POST /api/ml-service/jobs/[jobId]/evaluate` with `{ inputText, artifactId, exampleId? }`.
3. Route validates job id, input length, and provider configuration.
4. `classify-support-text.ts` calls the configured chat-completions-compatible endpoint with a structured JSON instruction; response is validated against `support-categories.ts`.
5. Expected categories from labeled examples are **not** sent to the provider; they are attached only in the response for match/mismatch UI.

## Provider / model (server-side)

- Default: OpenAI-compatible chat completions.
- Env (names only): `ML_INFERENCE_API_KEY` or `OPENAI_API_KEY`, optional `ML_INFERENCE_API_BASE_URL`, `ML_INFERENCE_MODEL`.
- Without a key, status reports not configured and the UI stays **Not Connected** (no fabricated success).

## Auth / security

- Keys stay on the server; no `NEXT_PUBLIC_*` inference secrets.
- Evaluate route runs in the Next.js app API layer (same-origin); provider errors are mapped to stable client error codes.
- Raw customer text is not persisted server-side; session history uses `sessionStorage` on the client.

## Response schema (normalized)

```json
{
  "category": "Billing Issue",
  "explanation": "optional string from model"
}
```

Confidence is shown only when the provider returns a usable score (currently omitted for LLM classification).

## Example inputs

See `support-text-examples.ts` — five fictional support messages with expected categories for comparison only.

## How to open the text workspace

1. ML Service → job **`Customer Support Classifier`** (`mljob-support-classifier`, dataset `ds-support-text`).
2. Tab **Test & Evaluate** → billing/delivery example chips → **Run Inference** (requires API key).

Vision/image ML jobs and datasets have been removed from the catalog; legacy image jobs are stripped from browser storage on load.

## Error handling

Mapped client errors: `not_configured`, `timeout`, `rate_limited`, `unauthorized`, `invalid_response`, `network_error`, `provider_error`. Failed runs do not show success predictions.

## Remaining for production

- Configure inference env vars and optional model/base URL.
- Serve trained artifact endpoint if predictions must come from the job’s own weights (today external API is labeled **Connected external model**).
- Text-generation live workspace (reuse Model Service playground).
- Full `ar` / `es` / `de` translations for new `evaluate` keys (English complete).

## Manual verification checklist

- [ ] Support classifier job shows text UI (not image grid).
- [ ] With API key: run all five examples; predictions differ from hardcoded fixtures.
- [ ] Without API key: **Not Connected**, Run Inference disabled.
- [ ] `npm run lint` and `npm run build` pass.