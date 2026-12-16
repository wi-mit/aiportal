import { RafayApiError, rafayRequest } from "@/lib/rafay/client";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function stripRafayPrefix(id: string): string {
  return id.startsWith("rafay-") ? id.slice("rafay-".length) : id;
}

/**
 * POST /api/rafay/compute/instances/[id]/actions
 * Executes lifecycle actions against Rafay:
 * - stop    -> PUT /v2/infra/project/{projectName}/cluster/{clusterName}/pause
 * - start   -> PUT /v2/infra/project/{projectName}/cluster/{clusterName}/resume
 * - restart -> PUT /edge/v1/projects/{projectId}/edges/{clusterId}/resetcluster/
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const clusterId = stripRafayPrefix(id);
    const body = (await request.json().catch(() => null)) as {
      action?: "stop" | "start" | "restart";
      projectId?: string;
      projectName?: string;
      clusterName?: string;
    } | null;

    const action = body?.action;
    const projectId = body?.projectId?.trim();
    const projectName = body?.projectName?.trim() || projectId;
    const clusterName = body?.clusterName?.trim() || clusterId;

    if (!action || !["stop", "start", "restart"].includes(action)) {
      return NextResponse.json(
        { ok: false, error: "invalid_action", message: "action must be stop, start, or restart." },
        { status: 400, headers: NO_STORE },
      );
    }

    if (action === "stop") {
      await rafayRequest(
        `/v2/infra/project/${encodeURIComponent(projectName || "")}/cluster/${encodeURIComponent(clusterName)}/pause`,
        { method: "PUT", signal: request.signal },
      );
    } else if (action === "start") {
      await rafayRequest(
        `/v2/infra/project/${encodeURIComponent(projectName || "")}/cluster/${encodeURIComponent(clusterName)}/resume`,
        { method: "PUT", signal: request.signal },
      );
    } else if (action === "restart") {
      if (!projectId) {
        return NextResponse.json(
          { ok: false, error: "missing_project_id", message: "projectId is required for restart." },
          { status: 400, headers: NO_STORE },
        );
      }
      await rafayRequest(
        `/edge/v1/projects/${encodeURIComponent(projectId)}/edges/${encodeURIComponent(clusterId)}/resetcluster/`,
        { method: "PUT", signal: request.signal },
      );
    }

    return NextResponse.json(
      { ok: true, source: "rafay", action, clusterId },
      { status: 200, headers: NO_STORE },
    );
  } catch (error) {
    if (error instanceof RafayApiError) {
      return NextResponse.json(
        { ok: false, error: error.code, message: error.message },
        { status: error.status, headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { ok: false, error: "upstream_error", message: "Unexpected error executing Rafay action." },
      { status: 502, headers: NO_STORE },
    );
  }
}
