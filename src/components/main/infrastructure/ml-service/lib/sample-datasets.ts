import type { MlJobType } from "../mock/types";

export interface MlSampleDatasetFixture {
  id: string;
  name: string;
  format: string;
  exampleSize: string;
  itemCount: number;
  compatibleJobTypes: MlJobType[];
  description: string;
  taskCategory: "text" | "tabular" | "llm" | "embedding" | "fraud";
}

export const ML_SAMPLE_DATASETS: MlSampleDatasetFixture[] = [
  {
    id: "ds-support-text",
    name: "Customer Support Text Classification",
    format: "CSV / JSONL",
    exampleSize: "~180 MB",
    itemCount: 92000,
    compatibleJobTypes: ["training", "fine_tuning", "evaluation"],
    description: "Ticket transcripts with support category labels.",
    taskCategory: "text",
  },
  {
    id: "ds-arabic-corpus",
    name: "Arabic Text Corpus",
    format: "JSONL",
    exampleSize: "~2.1 GB",
    itemCount: 450000,
    compatibleJobTypes: ["training", "fine_tuning"],
    description: "Arabic language modeling corpus for pre-training workloads.",
    taskCategory: "llm",
  },
  {
    id: "ds-fraud-transactions",
    name: "Fraud Detection Transactions",
    format: "Parquet",
    exampleSize: "~640 MB",
    itemCount: 2100000,
    compatibleJobTypes: ["training", "fine_tuning", "evaluation"],
    description: "Synthetic transaction features with fraud labels.",
    taskCategory: "fraud",
  },
  {
    id: "ds-embedding-eval",
    name: "Embedding Evaluation Samples",
    format: "JSONL",
    exampleSize: "~45 MB",
    itemCount: 12000,
    compatibleJobTypes: ["training", "evaluation"],
    description: "Query–document pairs for embedding quality checks.",
    taskCategory: "embedding",
  },
];

export function getMlSampleDataset(id: string) {
  return ML_SAMPLE_DATASETS.find((d) => d.id === id);
}

export const ML_CODE_TEMPLATES = [
  { id: "tpl-text-classification", label: "Text Classification", framework: "pytorch" },
  { id: "tpl-llm-finetune", label: "LLM Fine-tuning", framework: "pytorch" },
  { id: "tpl-embedding-train", label: "Embedding Training", framework: "pytorch" },
] as const;

export const ML_BASE_MODELS = [
  { id: "bert-base-text", label: "BERT Base text encoder" },
  { id: "llama-instruct-8b", label: "LLaMA Instruct 8B" },
] as const;