import { RafayApiError, rafayRequest } from "@/lib/rafay/client";
import { getRafayConfig } from "@/lib/rafay/config";
import { mapRafayClusterToComputeInstance } from "@/lib/rafay/mappers/compute-instance";
import type { RafayCluster } from "@/lib/rafay/types";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function stripRafayPrefix(id: string): string {
  return id.startsWith("rafay-") ? id.slice("rafay-".length) : id;
}

/**
 * GET /api/rafay/compute/instances/[id]?projectId=...
 * Fetches a single cluster from Rafay.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const clusterId = stripRafayPrefix(id);
    const projectId =
      request.nextUrl.searchParams.get("projectId")?.trim() ||
      getRafayConfig()?.projectId ||
      "";

    if (!projectId) {
      return NextResponse.json(
        { ok: false, error: "missing_project_id", message: "projectId is required." },
        { status: 400, headers: NO_STORE },
      );
    }

    const { data } = await rafayRequest<RafayCluster>(
      `/v1/infra/projects/${encodeURIComponent(projectId)}/clusters/${encodeURIComponent(clusterId)}/`,
      { signal: request.signal },
    );

    return NextResponse.json(
      { ok: true, source: "rafay", instance: mapRafayClusterToComputeInstance(data, projectId) },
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
      { ok: false, error: "upstream_error", message: "Unexpected error fetching Rafay cluster." },
      { status: 502, headers: NO_STORE },
    );
  }
}

/**
 * DELETE /api/rafay/compute/instances/[id]?projectId=...
 * Deletes a cluster in Rafay (`DELETE /v1/infra/projects/{project_id}/clusters/{cluster_id}/`).
 */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const clusterId = stripRafayPrefix(id);
    const projectId =
      request.nextUrl.searchParams.get("projectId")?.trim() ||
      getRafayConfig()?.projectId ||
      "";

    if (!projectId) {
      return NextResponse.json(
        { ok: false, error: "missing_project_id", message: "projectId is required." },
        { status: 400, headers: NO_STORE },
      );
    }

    await rafayRequest(
      `/v1/infra/projects/${encodeURIComponent(projectId)}/clusters/${encodeURIComponent(clusterId)}/`,
      { method: "DELETE", signal: request.signal },
    );

    return NextResponse.json({ ok: true, source: "rafay", deleted: clusterId }, { status: 200, headers: NO_STORE });
  } catch (error) {
    if (error instanceof RafayApiError) {
      return NextResponse.json(
        { ok: false, error: error.code, message: error.message },
        { status: error.status, headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { ok: false, error: "upstream_error", message: "Unexpected error deleting Rafay cluster." },
      { status: 502, headers: NO_STORE },
    );
  }
}
