import { RafayApiError, rafayRequest } from "@/lib/rafay/client";
import { getRafayConfig } from "@/lib/rafay/config";
import { mapRafayClusterToComputeInstance } from "@/lib/rafay/mappers/compute-instance";
import type { RafayCluster, RafayListResponse, RafayProject } from "@/lib/rafay/types";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/rafay/compute/instances
 * Fetches clusters from Rafay (`GET /v1/infra/projects/{project_id}/clusters/`)
 * and maps them into the GPU Instance UI shape.
 */
export async function GET(request: NextRequest) {
  try {
    const projectOverride = request.nextUrl.searchParams.get("projectId")?.trim();

    let projects: RafayProject[];
    if (projectOverride) {
      projects = [{ id: projectOverride, name: projectOverride }];
    } else {
      const { data: projectList } = await rafayRequest<RafayListResponse<RafayProject>>(
        "/v1/auth/projects/?limit=100",
        { signal: request.signal },
      );
      projects = Array.isArray(projectList.results) ? projectList.results : [];
    }

    const perProject = await Promise.all(
      projects.map(async (project) => {
        try {
          const { data } = await rafayRequest<RafayListResponse<RafayCluster>>(
            `/v1/infra/projects/${encodeURIComponent(project.id)}/clusters/`,
            { signal: request.signal },
          );
          const rows = Array.isArray(data.results) ? data.results : [];
          return rows.map((cluster) =>
            mapRafayClusterToComputeInstance(cluster, project.id, project.name),
          );
        } catch {
          return [];
        }
      }),
    );

    const seen = new Set<string>();
    const instances = perProject.flat().filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });

    return NextResponse.json(
      {
        ok: true,
        source: "rafay",
        projectCount: projects.length,
        count: instances.length,
        instances,
      },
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
      { ok: false, error: "upstream_error", message: "Unexpected error calling Rafay API." },
      { status: 502, headers: NO_STORE },
    );
  }
}

/**
 * POST /api/rafay/compute/instances
 * Creates a cluster in Rafay (`POST /v1/infra/projects/{project_id}/clusters/`).
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      name?: string;
      description?: string;
      projectId?: string;
      projectName?: string;
      clusterType?: string;
    } | null;

    const name = body?.name?.trim();
    if (!name) {
      return NextResponse.json(
        { ok: false, error: "invalid_request", message: "Instance name is required." },
        { status: 400, headers: NO_STORE },
      );
    }

    const cfg = getRafayConfig();
    let projectId = body?.projectId?.trim() || cfg?.projectId || "";
    let projectName = body?.projectName?.trim() || projectId;

    if (!projectId) {
      const { data: projectList } = await rafayRequest<RafayListResponse<RafayProject>>(
        "/v1/auth/projects/?limit=100",
        { signal: request.signal },
      );
      const first = projectList.results?.[0];
      if (!first) {
        return NextResponse.json(
          { ok: false, error: "no_project", message: "No Rafay project available." },
          { status: 400, headers: NO_STORE },
        );
      }
      projectId = first.id;
      projectName = first.name;
    }

    const { data: created } = await rafayRequest<RafayCluster>(
      `/v1/infra/projects/${encodeURIComponent(projectId)}/clusters/`,
      {
        method: "POST",
        body: {
          name,
          description: body?.description || `Created from GPU Instance UI (${name})`,
          cluster_type: body?.clusterType || "imported",
        },
        signal: request.signal,
      },
    );

    const instance = mapRafayClusterToComputeInstance(created, projectId, projectName);
    return NextResponse.json(
      { ok: true, source: "rafay", instance },
      { status: 201, headers: NO_STORE },
    );
  } catch (error) {
    if (error instanceof RafayApiError) {
      return NextResponse.json(
        { ok: false, error: error.code, message: error.message },
        { status: error.status, headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { ok: false, error: "upstream_error", message: "Unexpected error creating Rafay cluster." },
      { status: 502, headers: NO_STORE },
    );
  }
}
