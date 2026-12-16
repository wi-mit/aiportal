import type { MlEvaluateWorkspaceId } from "./evaluation-task-registry";
import type { DemoEvaluationSample } from "./evaluation-types";
import { SUPPORT_TEXT_EXAMPLE_INPUTS } from "./support-text-examples";

export function resolveMlPlaygroundExamplePrompts(
  workspace: MlEvaluateWorkspaceId,
  samples: DemoEvaluationSample[],
): string[] {
  if (workspace === "text-classification-live") {
    return SUPPORT_TEXT_EXAMPLE_INPUTS.map((row) => row.text);
  }

  const fromSamples = samples
    .map((sample) => {
      if (sample.task === "text-generation" && "prompt" in sample.input) {
        return sample.input.prompt;
      }
      if (sample.task === "text-classification" && "text" in sample.input) {
        return sample.input.text;
      }
      return sample.title;
    })
    .filter((line) => line.trim().length > 0);

  if (fromSamples.length > 0) {
    return fromSamples;
  }

  return [];
}