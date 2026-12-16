import type {
  DatasetEvaluationReportFixture,
  DemoEvaluationSample,
  MlEvaluationTask,
} from "./evaluation-types";

const TEXT_DATASET = "ds-support-text";
const FRAUD_DATASET = "ds-fraud-transactions";
const LLM_DATASET = "ds-arabic-corpus";
const EMBED_DATASET = "ds-embedding-eval";

export const TEXT_CLASSIFICATION_SAMPLES: DemoEvaluationSample[] = [
  {
    id: "txt-complaint-01",
    task: "text-classification",
    title: "Customer complaint",
    expectedLabel: "Billing",
    predictedLabel: "Billing",
    confidence: 89.1,
    isMatch: true,
    simulatedDurationMs: 540,
    compatibleDatasetIds: [TEXT_DATASET],
    compatibleTemplateIds: ["tpl-text-classification"],
    input: {
      chipLabel: "Customer complaint",
      text: "I was charged twice for the same subscription renewal this month.",
    },
    classScores: [
      { label: "Billing", probability: 89.1 },
      { label: "Technical", probability: 7.4 },
      { label: "General", probability: 3.5 },
    ],
  },
  {
    id: "txt-feedback-02",
    task: "text-classification",
    title: "Product feedback",
    expectedLabel: "General",
    predictedLabel: "General",
    confidence: 86.7,
    isMatch: true,
    simulatedDurationMs: 510,
    compatibleDatasetIds: [TEXT_DATASET],
    compatibleTemplateIds: ["tpl-text-classification"],
    input: {
      chipLabel: "Product feedback",
      text: "The mobile app is faster after the latest update — nice work.",
    },
    classScores: [
      { label: "General", probability: 86.7 },
      { label: "Technical", probability: 9.8 },
      { label: "Billing", probability: 3.5 },
    ],
  },
  {
    id: "txt-support-03",
    task: "text-classification",
    title: "Support request",
    expectedLabel: "Technical",
    predictedLabel: "Technical",
    confidence: 92.4,
    isMatch: true,
    simulatedDurationMs: 530,
    compatibleDatasetIds: [TEXT_DATASET],
    compatibleTemplateIds: ["tpl-text-classification"],
    input: {
      chipLabel: "Support request",
      text: "GPU notebook disconnects from the workspace VPN every 20 minutes.",
    },
    classScores: [
      { label: "Technical", probability: 92.4 },
      { label: "Billing", probability: 4.2 },
      { label: "General", probability: 3.4 },
    ],
  },
];

export const FRAUD_DETECTION_SAMPLES: DemoEvaluationSample[] = [
  {
    id: "fraud-txn-demo-001",
    task: "fraud-detection",
    title: "Low-risk retail purchase",
    expectedLabel: "Legitimate",
    predictedLabel: "Legitimate",
    confidence: 11.2,
    isMatch: true,
    simulatedDurationMs: 680,
    compatibleDatasetIds: [FRAUD_DATASET],
    fraudRiskPercent: 11.2,
    fraudRiskCategory: "low",
    fraudExplanation: "Amount and region match typical retail patterns for this account.",
    input: {
      transactionId: "TXN-DEMO-001",
      amount: "142.50 AED",
      type: "Retail POS",
      region: "Dubai — Marina",
      pattern: "Recurring merchant, daytime",
    },
  },
  {
    id: "fraud-txn-demo-002",
    task: "fraud-detection",
    title: "Medium-risk cross-border",
    expectedLabel: "Review",
    predictedLabel: "Review",
    confidence: 54.0,
    isMatch: true,
    simulatedDurationMs: 720,
    compatibleDatasetIds: [FRAUD_DATASET],
    fraudRiskPercent: 54.0,
    fraudRiskCategory: "medium",
    fraudExplanation: "Unusual region jump within 2 hours; velocity within elevated band.",
    input: {
      transactionId: "TXN-DEMO-002",
      amount: "3,280.00 AED",
      type: "Online transfer",
      region: "Abu Dhabi → EU",
      pattern: "Cross-border, off-hours",
    },
  },
  {
    id: "fraud-txn-demo-003",
    task: "fraud-detection",
    title: "High-risk burst pattern",
    expectedLabel: "Fraud",
    predictedLabel: "Fraud",
    confidence: 87.0,
    isMatch: true,
    simulatedDurationMs: 700,
    compatibleDatasetIds: [FRAUD_DATASET],
    fraudRiskPercent: 87.0,
    fraudRiskCategory: "high",
    fraudExplanation: "Multiple high-value attempts from new device fingerprint in 6 minutes.",
    input: {
      transactionId: "TXN-DEMO-003",
      amount: "18,950.00 AED",
      type: "Card not present",
      region: "Remote — flagged ASN",
      pattern: "Velocity burst, new device",
    },
  },
];

export const LLM_GENERATION_SAMPLES: DemoEvaluationSample[] = [
  {
    id: "llm-support-summary-01",
    task: "text-generation",
    title: "Support request summary",
    expectedLabel: "Fine-tuned preferred",
    predictedLabel: "Fine-tuned preferred",
    confidence: 100,
    isMatch: true,
    simulatedDurationMs: 1100,
    compatibleDatasetIds: [LLM_DATASET],
    compatibleTemplateIds: ["tpl-llm-finetune"],
    input: {
      prompt: "Summarize this support request.",
      baseModelResponse:
        "The user mentions connectivity problems and asks for help with their account settings.",
      fineTunedResponse:
        "Customer reports VPN drops on GPU notebooks every 20 minutes; requests stable workspace access.",
    },
  },
  {
    id: "llm-tone-02",
    task: "text-generation",
    title: "Tone-aligned reply",
    expectedLabel: "Fine-tuned preferred",
    predictedLabel: "Fine-tuned preferred",
    confidence: 100,
    isMatch: true,
    simulatedDurationMs: 1050,
    compatibleDatasetIds: [LLM_DATASET],
    compatibleTemplateIds: ["tpl-llm-finetune"],
    input: {
      prompt: "Draft a short empathetic reply to a billing dispute.",
      baseModelResponse: "We received your message about a charge. Please contact support.",
      fineTunedResponse:
        "We’re sorry for the duplicate charge — our team is reviewing the renewal and will confirm within one business day.",
    },
  },
];

export const ALL_DEMO_EVALUATION_SAMPLES: DemoEvaluationSample[] = [
  ...TEXT_CLASSIFICATION_SAMPLES,
  ...FRAUD_DETECTION_SAMPLES,
  ...LLM_GENERATION_SAMPLES,
];

export const DATASET_EVALUATION_REPORTS: DatasetEvaluationReportFixture[] = [
  {
    datasetId: TEXT_DATASET,
    sampleCount: 9200,
    accuracy: 0.887,
    precision: 0.876,
    recall: 0.862,
    f1: 0.869,
    evaluationDatasetLabel: "Support tickets holdout",
    confusionMatrix: {
      labels: ["Billing", "Technical", "General"],
      rows: [
        [2104, 112, 48],
        [94, 2288, 76],
        [52, 88, 1338],
      ],
    },
  },
  {
    datasetId: FRAUD_DATASET,
    sampleCount: 210000,
    accuracy: 0.961,
    precision: 0.884,
    recall: 0.812,
    f1: 0.846,
    evaluationDatasetLabel: "Synthetic transactions holdout",
  },
  {
    datasetId: EMBED_DATASET,
    sampleCount: 1200,
    accuracy: 0.842,
    precision: 0.831,
    recall: 0.828,
    f1: 0.829,
    evaluationDatasetLabel: "Query–document pairs (embedding eval)",
  },
];

export function getSamplesForTask(task: MlEvaluationTask): DemoEvaluationSample[] {
  return ALL_DEMO_EVALUATION_SAMPLES.filter((s) => s.task === task);
}

export function getDatasetEvaluationReport(datasetId: string) {
  return DATASET_EVALUATION_REPORTS.find((r) => r.datasetId === datasetId);
}

export function getDemoSampleById(id: string) {
  return ALL_DEMO_EVALUATION_SAMPLES.find((s) => s.id === id);
}