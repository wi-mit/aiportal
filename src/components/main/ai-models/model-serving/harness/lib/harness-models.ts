import type { AccessPrincipal } from "@/components/main/paas-journeys/lib/principal-picker-types";
import {
  CHAT_VOICE_SLA_OPTIONS,
  CODING_SLA_OPTIONS,
  HARNESS_CATALOG,
  type CodingStrategy,
  type HarnessId,
  type HarnessSlaOption,
} from "@/components/main/paas-journeys/mock/harness-catalog";
import { AIPORTAL_DEMO_MODELS } from "@/components/main/paas-journeys/mock/aiportal-models";

export type CodingRole = "efficient" | "capable";

export interface HarnessModelRow {
  rowId: string;
  modelId: string;
  sla: HarnessSlaOption;
  role?: CodingRole;
  judge?: boolean;
  quotaPrincipals: AccessPrincipal[];
  /** Output tokens per month for the principals above; 0 means unlimited. */
  quotaOutputTokens: number;
}

export interface HarnessProfileTurn {
  role: "user" | "assistant";
  content: string;
}

export interface HarnessProfileSession {
  id: string;
  title: string;
  turns: HarnessProfileTurn[];
}

export type ProfilingScheduleMode = "now" | "queue" | "schedule";

export const CODING_STRATEGIES: CodingStrategy[] = [
  "task",
  "execution",
  "task-execution",
  "plan-based",
  "escalation",
  "advisor-gated",
  "verification-gated",
];

export const DEFAULT_CODING_STRATEGY: CodingStrategy = "task-execution";

export const ASR_MODEL_ID = "cohere-transcribe-arabic";
export const TTS_MODEL_ID = "habibi-tts";

/** Chat models a harness row can pick (ASR / TTS are fixed rows on the voice harness). */
export const HARNESS_CHAT_MODELS = AIPORTAL_DEMO_MODELS.filter(
  (model) => model.capabilities.includes("chat") && model.aiportalHarnessEligible,
);

const SLA_MULTIPLIER: Record<HarnessSlaOption, number> = {
  "best-effort": 1,
  "1min": 1.25,
  "30s": 1.6,
  "15s": 2.2,
  "10s": 1.5,
  "5s": 2.1,
  "2s": 3,
};

const HARNESS_MULTIPLIER: Record<HarnessId, number> = {
  "chat-internet": 1,
  "voice-internet": 1.35,
  "ai-coding": 1.2,
  "personal-agent": 1,
};

export function slaOptionsFor(harnessId: HarnessId): HarnessSlaOption[] {
  return harnessId === "ai-coding" ? CODING_SLA_OPTIONS : CHAT_VOICE_SLA_OPTIONS;
}

/** Demo-grade harness UX never surfaces billable token or monthly rates. */
export const HARNESS_DEMO_ZERO_PRICING = true;

export function isHarnessBundledVoiceModel(modelId: string): boolean {
  return modelId === ASR_MODEL_ID || modelId === TTS_MODEL_ID;
}

/** Monthly platform charge from the 3rd chat model onward (0 in demo display). */
export function harnessMonthlyChargeAed(harnessId: HarnessId, chatModelCount: number): number {
  if (HARNESS_DEMO_ZERO_PRICING) return 0;
  const harness = HARNESS_CATALOG.find((h) => h.id === harnessId);
  if (!harness?.baseMonthlyChargeAed) return 0;
  if (chatModelCount <= harness.freeModelSlots) return 0;
  return harness.baseMonthlyChargeAed;
}

/** Single output AED / 1M tokens rate for a model + SLA on a harness. */
export function outputRateFor(modelId: string, harnessId: HarnessId, sla: HarnessSlaOption): number {
  if (isHarnessBundledVoiceModel(modelId) || HARNESS_DEMO_ZERO_PRICING) return 0;
  const model = AIPORTAL_DEMO_MODELS.find((m) => m.id === modelId);
  const base = model?.pricing?.outputPerMillionTokens ?? 1;
  const rate = base * SLA_MULTIPLIER[sla] * HARNESS_MULTIPLIER[harnessId];
  return Math.round(rate * 100) / 100;
}

/** Flash tiers are "Efficient"; full-size models are "Capable". */
export function defaultRoleFor(modelId: string): CodingRole {
  return /flash/i.test(modelId) ? "efficient" : "capable";
}

let rowCounter = 0;

export function createModelRow(
  modelId: string,
  harnessId: HarnessId,
  partial?: Partial<HarnessModelRow>,
): HarnessModelRow {
  rowCounter += 1;
  return {
    rowId: `row-${Date.now().toString(36)}-${rowCounter}`,
    modelId,
    sla: "best-effort",
    role: harnessId === "ai-coding" ? defaultRoleFor(modelId) : undefined,
    judge: false,
    quotaPrincipals: [],
    quotaOutputTokens: 0,
    ...partial,
  };
}

/** First row index (1-based) that uses each model id. */
export function modelUsageByRow(rows: HarnessModelRow[]): Map<string, number> {
  const map = new Map<string, number>();
  rows.forEach((row, index) => {
    if (!map.has(row.modelId)) {
      map.set(row.modelId, index + 1);
    }
  });
  return map;
}

export function hasDuplicateModelIds(rows: HarnessModelRow[]): boolean {
  const ids = rows.map((row) => row.modelId);
  return new Set(ids).size !== ids.length;
}

/** Next chat model id not yet assigned to a row; prefers complementary coding roles when possible. */
export function nextAvailableModelId(
  rows: HarnessModelRow[],
  harnessId: HarnessId,
  catalog = HARNESS_CHAT_MODELS,
): string | undefined {
  const used = new Set(rows.map((row) => row.modelId));
  const available = catalog.filter((model) => !used.has(model.id));
  if (available.length === 0) return undefined;

  if (harnessId === "ai-coding") {
    const hasEfficient = rows.some((row) => defaultRoleFor(row.modelId) === "efficient");
    const hasCapable = rows.some((row) => defaultRoleFor(row.modelId) === "capable");
    if (hasEfficient && !hasCapable) {
      const capable = available.find((model) => defaultRoleFor(model.id) === "capable");
      if (capable) return capable.id;
    }
    if (hasCapable && !hasEfficient) {
      const efficient = available.find((model) => defaultRoleFor(model.id) === "efficient");
      if (efficient) return efficient.id;
    }
  }

  return available[0]?.id;
}

export function defaultRowsFor(harnessId: HarnessId): HarnessModelRow[] {
  if (harnessId === "ai-coding") {
    return [
      createModelRow("deepseek-v4-1-flash", harnessId, { judge: true }),
      createModelRow("glm-5-3", harnessId),
    ];
  }
  return [createModelRow("deepseek-v4-1-flash", harnessId)];
}

export function isSlaBased(rows: HarnessModelRow[]): boolean {
  return rows.some((row) => row.sla !== "best-effort");
}

const PROFILE_PROMPTS: Record<HarnessId, [string, string][]> = {
  "chat-internet": [
    ["What changed in UAE visa rules this month?", "Here is a summary of the latest updates from official sources..."],
    ["Compare the two options you found.", "Option A is faster to process; option B allows longer stays..."],
  ],
  "voice-internet": [
    ["(audio) ما هو الطقس في دبي اليوم؟", "(audio) الطقس في دبي مشمس مع درجة حرارة ٣٢ درجة."],
    ["(audio) And tomorrow?", "(audio) Tomorrow is expected to be slightly cooler at 30 degrees."],
  ],
  "ai-coding": [
    ["Add pagination to the users endpoint.", "Plan: update the query, add limit/offset params, extend tests..."],
    ["Run the tests and fix failures.", "Two tests failed on the empty page case; fixed and re-ran: all passing."],
  ],
  "personal-agent": [],
};

export function seedProfileSessions(harnessId: HarnessId): HarnessProfileSession[] {
  const prompts = PROFILE_PROMPTS[harnessId];
  return [1, 2, 3].map((n) => ({
    id: `${harnessId}-session-${n}`,
    title: `Session ${n}`,
    turns: prompts.flatMap(([user, assistant]) => [
      { role: "user" as const, content: user },
      { role: "assistant" as const, content: assistant },
    ]),
  }));
}

export function parseProfileSessions(raw: string): HarnessProfileSession[] | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : (parsed as { sessions?: unknown })?.sessions;
    if (!Array.isArray(list)) return null;
    const sessions = list.map((item, index) => {
      const session = item as Partial<HarnessProfileSession>;
      if (!Array.isArray(session.turns)) throw new Error("turns");
      return {
        id: typeof session.id === "string" ? session.id : `uploaded-${index + 1}`,
        title: typeof session.title === "string" ? session.title : `Session ${index + 1}`,
        turns: session.turns.map((turn) => {
          if (
            (turn.role !== "user" && turn.role !== "assistant") ||
            typeof turn.content !== "string"
          ) {
            throw new Error("turn");
          }
          return { role: turn.role, content: turn.content };
        }),
      };
    });
    return sessions.length > 0 ? sessions : null;
  } catch {
    return null;
  }
}

export function generateAdminPassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  const bytes = new Uint32Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export const SAML_SAMPLE_JSON = JSON.stringify(
  {
    auth: {
      mode: "saml",
      saml: {
        entityId: "https://idp.example.com/metadata",
        ssoUrl: "https://idp.example.com/sso",
        x509Certificate: "-----BEGIN CERTIFICATE-----...",
        attributeMapping: { email: "mail", groups: "memberOf" },
      },
    },
  },
  null,
  2,
);

export const OIDC_SAMPLE_JSON = JSON.stringify(
  {
    auth: {
      mode: "oidc",
      oidc: {
        issuer: "https://login.example.com",
        clientId: "<client-id>",
        clientSecret: "<client-secret>",
        scopes: ["openid", "profile", "email"],
        groupsClaim: "groups",
      },
    },
  },
  null,
  2,
);
