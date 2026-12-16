import {
  getMlInferenceModelId,
  getMlInferenceProviderLabel,
  isMlInferenceConfigured,
} from "@/lib/ml-inference/config";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const configured = isMlInferenceConfigured();
  return NextResponse.json(
    {
      configured,
      modelId: configured ? getMlInferenceModelId() : null,
      providerLabel: configured ? getMlInferenceProviderLabel() : null,
    },
    { headers: NO_STORE },
  );
}