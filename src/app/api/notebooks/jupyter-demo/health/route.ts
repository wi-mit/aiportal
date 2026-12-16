import { checkJupyterDemoHealth } from "@/lib/notebooks/jupyter-demo-server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await checkJupyterDemoHealth();
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}