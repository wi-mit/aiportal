export type HarnessId =
  | "chat-internet"
  | "voice-internet"
  | "ai-coding"
  | "personal-agent";

export interface HarnessDefinition {
  id: HarnessId;
  nameKey: string;
  descriptionKey: string;
  disabled?: boolean;
  maxModels: number;
  freeModelSlots: number;
  baseMonthlyChargeAed?: number;
  supportsSla: boolean;
  supportsAsrTts?: boolean;
  supportsCodingStrategy?: boolean;
}

export const HARNESS_CATALOG: HarnessDefinition[] = [
  {
    id: "chat-internet",
    nameKey: "chatInternet",
    descriptionKey: "chatInternetDesc",
    maxModels: 4,
    freeModelSlots: 2,
    baseMonthlyChargeAed: 1200,
    supportsSla: true,
  },
  {
    id: "voice-internet",
    nameKey: "voiceInternet",
    descriptionKey: "voiceInternetDesc",
    maxModels: 4,
    freeModelSlots: 2,
    baseMonthlyChargeAed: 1500,
    supportsSla: true,
    supportsAsrTts: true,
  },
  {
    id: "ai-coding",
    nameKey: "aiCoding",
    descriptionKey: "aiCodingDesc",
    maxModels: 4,
    freeModelSlots: 2,
    baseMonthlyChargeAed: 1800,
    supportsSla: true,
    supportsCodingStrategy: true,
  },
  {
    id: "personal-agent",
    nameKey: "personalAgent",
    descriptionKey: "personalAgentDesc",
    disabled: true,
    maxModels: 0,
    freeModelSlots: 0,
    supportsSla: false,
  },
];

export type HarnessSlaOption = "best-effort" | "1min" | "30s" | "15s" | "10s" | "5s" | "2s";

export const CHAT_VOICE_SLA_OPTIONS: HarnessSlaOption[] = [
  "best-effort",
  "1min",
  "30s",
  "15s",
];

export const CODING_SLA_OPTIONS: HarnessSlaOption[] = ["best-effort", "10s", "5s", "2s"];

export type CodingStrategy =
  | "task"
  | "execution"
  | "task-execution"
  | "plan-based"
  | "escalation"
  | "advisor-gated"
  | "verification-gated";