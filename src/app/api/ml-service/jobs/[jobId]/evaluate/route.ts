import {
  SupportTextClassificationError,
  classifySupportCustomerText,
} from "@/lib/ml-inference/classify-support-text";
import {
  assertTextClassificationEvaluateAllowed,
  parseEvaluateRequestBody,
} from "@/components/main/infrastructure/ml-service/lib/validate-evaluate-request";
import { getSupportTextExampleById } from "@/components/main/infrastructure/ml-service/lib/support-text-examples";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json({ ok: false, error: code, message }, { status, headers: NO_STORE });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await context.params;
  if (!/^mljob-[a-z0-9-]+$/i.test(jobId)) {
    return errorResponse("invalid_job", "Invalid job identifier.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("invalid_body", "Request body must be JSON.", 400);
  }

  let parsed;
  try {
    parsed = parseEvaluateRequestBody(body);
  } catch {
    return errorResponse("invalid_body", "Request body failed validation.", 400);
  }

  try {
    assertTextClassificationEvaluateAllowed(parsed);
  } catch {
    return errorResponse("not_eligible", "This job is not eligible for text classification inference.", 403);
  }

  try {
    const result = await classifySupportCustomerText(parsed.inputText);
    const example = parsed.exampleId ? getSupportTextExampleById(parsed.exampleId) : undefined;
    const expectedCategory = example?.expectedCategory;

    return NextResponse.json(
      {
        ok: true,
        jobId,
        result: {
          kind: "text-classification" as const,
          requestId: result.requestId,
          predictedCategory: result.category,
          explanation: result.explanation,
          expectedCategory,
          modelId: result.modelId,
          modelSource: result.modelSource,
          artifactId: parsed.artifactId,
          artifactName: parsed.artifactName,
          responseTimeMs: result.responseTimeMs,
          status: "completed" as const,
          usage: result.usage,
          raw: result.raw,
          inputPreview: parsed.inputText.trim().slice(0, 120),
          exampleId: parsed.exampleId,
          evaluatedAt: new Date().toISOString(),
        },
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    if (error instanceof SupportTextClassificationError) {
      return errorResponse(error.code, error.message, error.status);
    }
    return errorResponse("internal", "Inference request failed.", 500);
  }
}