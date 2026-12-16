import {
  isNotebookAuthorizedForDemoToken,
  resolveJupyterDemoAccessToken,
} from "@/lib/notebooks/jupyter-demo-server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const notebookId = searchParams.get("notebookId")?.trim() ?? "";
  if (!isNotebookAuthorizedForDemoToken(notebookId)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const token = await resolveJupyterDemoAccessToken();
  if (!token) {
    return NextResponse.json({ available: false });
  }

  return NextResponse.json(
    { available: true, token },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}