import type { ProjectFormValues } from "./schema";

/** Demo-ready defaults for the create wizard (fully editable). */
export function buildExampleWorkspaceFormValues(): ProjectFormValues {
  return {
    workspaceName: "nlp-sandbox-ws",
    displayName: "NLP Sandbox",
    description:
      "Workspace for NLP notebooks, embeddings experiments, and fine-tuning demos.",
    labelRows: [
      { key: "environment", value: "development" },
      { key: "team", value: "ml-platform" },
    ],
    annotationRows: [
      { key: "purpose", value: "Demo workspace for the customer portal" },
    ],
  };
}