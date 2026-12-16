import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import { buildDefaultMlJobFormValues, type MlJobFormValues } from "./schema";

/** Completed-job shape for Customer Support Text Classification (live inference evaluate tab). */
export function buildSupportClassifierExampleFormValues(
  compartmentId: string = DEMO_COMPARTMENT_ID,
): MlJobFormValues {
  return {
    ...buildDefaultMlJobFormValues(compartmentId),
    name: "customer-support-classifier",
    displayName: "Customer Support Classifier",
    jobType: "fine_tuning",
    description:
      "Fine-tune a text classifier on customer support transcripts for billing, delivery, and account workflows.",
    experimentId: "exp-support-gitex",
    environmentId: "pytorch",
    codeSourceType: "template",
    codeTemplateId: "tpl-text-classification",
    entryCommand: "python train.py",
    baseModelId: "bert-base-text",
    dataSourceType: "sample",
    trainingDatasetId: "ds-support-text",
    validationDatasetId: "ds-support-text",
    datasetDirectory: "/data/train",
    outputDestinationType: "platform_managed",
    outputDirectory: "/outputs/customer-support-classifier",
    computeType: "gpu",
    shapeId: "VM.H200.1gpu",
    epochs: 8,
    batchSize: 64,
    learningRate: "0.00005",
    maxRuntimeHours: 24,
    workerCount: 1,
    enableCheckpoints: true,
    checkpointIntervalEpochs: 2,
    termsAccepted: false,
  };
}