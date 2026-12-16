import type { ComputeInstanceFormValues } from "./schema";
import type { ComputeInstanceRecord } from "../mock/types";
import { getPlacementTargetRecord } from "./placement-targets";

export type PlacementValidationMessage =
  | "duplicatePlacementRule"
  | "contradictoryPlacementRule"
  | "invalidPlacementTarget"
  | "cannotTargetSelf"
  | "affinityRulesRequired";

export interface PlacementValidationIssue {
  message: PlacementValidationMessage;
  index?: number;
  blocking: boolean;
}

export function validatePlacementPreferences(
  rules: ComputeInstanceFormValues["placementPreferences"],
  instances: ComputeInstanceRecord[],
  context: {
    excludeInstanceId?: string;
    excludeInstanceName?: string;
    requireAtLeastOne?: boolean;
  },
): PlacementValidationIssue[] {
  const issues: PlacementValidationIssue[] = [];

  if (context.requireAtLeastOne && rules.length === 0) {
    issues.push({ message: "affinityRulesRequired", blocking: true });
    return issues;
  }

  const seenRelationTarget = new Set<string>();
  const targetRelations = new Map<string, Set<string>>();

  rules.forEach((rule, index) => {
    const relationTargetKey = `${rule.relationType}:${rule.targetInstanceId}`;
    if (seenRelationTarget.has(relationTargetKey)) {
      issues.push({ message: "duplicatePlacementRule", index, blocking: true });
    }
    seenRelationTarget.add(relationTargetKey);

    const relations = targetRelations.get(rule.targetInstanceId) ?? new Set<string>();
    if (
      relations.size > 0 &&
      !relations.has(rule.relationType)
    ) {
      issues.push({ message: "contradictoryPlacementRule", index, blocking: true });
    }
    relations.add(rule.relationType);
    targetRelations.set(rule.targetInstanceId, relations);

    if (rule.targetInstanceId === context.excludeInstanceId) {
      issues.push({ message: "cannotTargetSelf", index, blocking: true });
    }

    const target = getPlacementTargetRecord(instances, rule.targetInstanceId);
    if (!target) {
      issues.push({ message: "invalidPlacementTarget", index, blocking: true });
      return;
    }

    const draftName = context.excludeInstanceName?.trim();
    if (draftName && target.form.instanceName === draftName) {
      issues.push({ message: "cannotTargetSelf", index, blocking: true });
    }
  });

  return issues;
}