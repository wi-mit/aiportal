import type { AiActivityEvent } from "../../lib/activity-log";
import type {
  DeploymentLifecycleEvent,
  ModelDeploymentRecord,
} from "../mock/types";

function event(
  partial: Omit<DeploymentLifecycleEvent, "id"> & { id?: string },
): DeploymentLifecycleEvent {
  return {
    id: partial.id ?? `dep-evt-${partial.createdAt}-${partial.title.slice(0, 8)}`,
    ...partial,
  };
}

export function mergeDeploymentActivityEvents(
  deployment: ModelDeploymentRecord,
  globalLog: AiActivityEvent[],
): DeploymentLifecycleEvent[] {
  const stored = deployment.lifecycleEvents ?? [];
  const derived: DeploymentLifecycleEvent[] = [];

  if (stored.length === 0) {
    derived.push(
      event({
        category: "deployment",
        title: "Deployment created",
        description: "Configuration saved and provisioning queued.",
        status: "info",
        createdAt: deployment.createdAt,
      }),
    );
    if (deployment.provisioning?.completedAt) {
      derived.push(
        event({
          category: "deployment",
          title: "Provisioning completed",
          description: "Deployment marked ready for inference.",
          status: "success",
          createdAt: deployment.provisioning.completedAt,
        }),
      );
    }
    if (deployment.status === "running" && deployment.endpoint) {
      derived.push(
        event({
          category: "lifecycle",
          title: "Deployment marked running",
          description: "Inference endpoint registered.",
          status: "success",
          createdAt: deployment.provisioning?.completedAt ?? deployment.createdAt,
        }),
      );
    }
  }

  const fromGlobal: DeploymentLifecycleEvent[] = globalLog
    .filter((e) => e.resourceId === deployment.id)
    .map((e) =>
      event({
        category: e.type.includes("test")
          ? "testing"
          : e.type.includes("rate")
            ? "configuration"
            : "deployment",
        title: e.title,
        description: e.status ? `Status: ${e.status}` : "Organization activity",
        status:
          e.type.includes("failed") || e.type.includes("revoked")
            ? "error"
            : "success",
        createdAt: e.createdAt,
        id: e.id,
      }),
    );

  const combined = [...stored, ...derived, ...fromGlobal];
  const byId = new Map<string, DeploymentLifecycleEvent>();
  for (const item of combined) {
    byId.set(item.id, item);
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function filterDeploymentEvents(
  events: DeploymentLifecycleEvent[],
  filter: "all" | DeploymentLifecycleEvent["category"],
): DeploymentLifecycleEvent[] {
  if (filter === "all") {
    return events;
  }
  return events.filter((e) => e.category === filter);
}