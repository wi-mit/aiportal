export type ManagedAiPlaygroundInputMode = "chat" | "text_task" | "json_request";

export interface ManagedAiTextFieldSpec {
  id: string;
  labelKey: string;
  placeholderKey?: string;
  multiline?: boolean;
  required?: boolean;
}

const YOUTUBE_FIELDS: ManagedAiTextFieldSpec[] = [
  {
    id: "videoUrl",
    labelKey: "youtubeVideoUrl",
    placeholderKey: "youtubeVideoUrlPlaceholder",
    required: true,
  },
  {
    id: "analysisRequest",
    labelKey: "analysisRequest",
    placeholderKey: "analysisRequestPlaceholder",
    multiline: true,
  },
];

const AUDITOR_FIELDS: ManagedAiTextFieldSpec[] = [
  { id: "userQuestion", labelKey: "userQuestion", placeholderKey: "userQuestionPlaceholder", required: true },
  {
    id: "responseToAudit",
    labelKey: "responseToAudit",
    placeholderKey: "responseToAuditPlaceholder",
    multiline: true,
    required: true,
  },
  {
    id: "evaluationInstructions",
    labelKey: "evaluationInstructions",
    placeholderKey: "evaluationInstructionsPlaceholder",
    multiline: true,
  },
];

const BLOG_FIELDS: ManagedAiTextFieldSpec[] = [
  { id: "topic", labelKey: "topic", placeholderKey: "topicPlaceholder", required: true },
  { id: "audience", labelKey: "audience", placeholderKey: "audiencePlaceholder" },
  {
    id: "writingInstructions",
    labelKey: "writingInstructions",
    placeholderKey: "writingInstructionsPlaceholder",
    multiline: true,
  },
];

/** Declared input contract per workload template (text-only). */
export function resolvePlaygroundInputMode(templateKey: string): ManagedAiPlaygroundInputMode {
  if (templateKey === "llm-auditor") {
    return "text_task";
  }
  if (
    templateKey === "youtube-analyst" ||
    templateKey === "blog-writer" ||
    templateKey === "financial-advisor" ||
    templateKey === "ai-security-agent"
  ) {
    return "text_task";
  }
  return "chat";
}

export function resolvePlaygroundTextFields(templateKey: string): ManagedAiTextFieldSpec[] {
  if (templateKey === "youtube-analyst") {
    return YOUTUBE_FIELDS;
  }
  if (templateKey === "llm-auditor") {
    return AUDITOR_FIELDS;
  }
  if (templateKey === "blog-writer") {
    return BLOG_FIELDS;
  }
  if (templateKey === "financial-advisor") {
    return [
      {
        id: "prompt",
        labelKey: "financialPrompt",
        placeholderKey: "financialPromptPlaceholder",
        multiline: true,
        required: true,
      },
    ];
  }
  if (templateKey === "ai-security-agent") {
    return [
      {
        id: "alertText",
        labelKey: "securityAlert",
        placeholderKey: "securityAlertPlaceholder",
        multiline: true,
        required: true,
      },
    ];
  }
  return [];
}

/** Demo text defaults for smooth Playground testing (text-only). */
export function resolvePlaygroundDefaultValues(templateKey: string): Record<string, string> {
  if (templateKey === "youtube-analyst") {
    return {
      videoUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
      analysisRequest:
        "Summarize the main points of this video and list three important conclusions.",
    };
  }
  if (templateKey === "llm-auditor") {
    return {
      userQuestion: "What is the largest planet in our solar system?",
      responseToAudit: "Jupiter is the largest planet in our solar system.",
      evaluationInstructions:
        "Check factual accuracy, completeness and unsupported claims.",
    };
  }
  if (templateKey === "blog-writer") {
    return {
      topic: "How AI infrastructure supports enterprise applications",
      audience: "Technology decision-makers",
      writingInstructions: "Write a short, informative article using clear headings.",
    };
  }
  if (templateKey === "financial-advisor") {
    return {
      prompt:
        "Compare two hypothetical portfolio allocations based on their risk exposure.",
    };
  }
  if (templateKey === "ai-security-agent") {
    return {
      alertText:
        '{"alertId":"SEC-4421","severity":"high","summary":"Multiple failed sign-ins from unusual IP","sourceIp":"203.0.113.44"}',
    };
  }
  return {};
}

export function primaryActionLabelKey(templateKey: string): string {
  if (templateKey === "youtube-analyst") {
    return "analyzeVideo";
  }
  if (templateKey === "llm-auditor") {
    return "evaluateResponse";
  }
  if (templateKey === "blog-writer") {
    return "generateContent";
  }
  return "runTest";
}