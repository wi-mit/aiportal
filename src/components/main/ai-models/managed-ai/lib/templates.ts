export interface WorkloadTemplateScenario {
  key: string;
  name: string;
  kind: "native" | "alternate";
  description: string;
}

export interface WorkloadTemplate {
  key: string;
  name: string;
  description: string;
  version: string;
  versions: string[];
  scenarios: WorkloadTemplateScenario[];
}

const defaultScenarios: WorkloadTemplateScenario[] = [
  {
    key: "native",
    name: "native",
    kind: "native",
    description:
      "Native deployment: containerised agent served on the platform with the default inference target.",
  },
  {
    key: "local-dev",
    name: "local-dev",
    kind: "alternate",
    description: "Alternate scenario for local development and smoke testing.",
  },
];

/** Workloads the mock repository scan can discover. */
export const WORKLOAD_TEMPLATES: WorkloadTemplate[] = [
  {
    key: "youtube-analyst",
    name: "Youtube Analyst",
    description:
      "Agent that analyses YouTube videos and summarises findings. Served on port 8080.",
    version: "0.1.3",
    versions: ["0.1.3", "0.1.2"],
    scenarios: defaultScenarios,
  },
  {
    key: "retail-ai-location-strategy",
    name: "Retail AI Location Strategy",
    description:
      "Multi-agent workflow that scores candidate retail locations using market and footfall data.",
    version: "0.2.0",
    versions: ["0.2.0", "0.1.9"],
    scenarios: defaultScenarios,
  },
  {
    key: "llm-auditor",
    name: "LLM Auditor",
    description:
      "Multi-agent LLM fact-checking service. A sequential pipeline of critic and reviser agents evaluates LLM-generated answers, verifies factual accuracy using web search, and rewrites responses to correct inaccuracies. Exposes a web UI on port 8080.",
    version: "0.1.4",
    versions: ["0.1.4", "0.1.3", "0.1.2"],
    scenarios: defaultScenarios,
  },
  {
    key: "story-teller",
    name: "Story Teller",
    description: "Creative writing agent that produces illustrated stories from a short prompt.",
    version: "0.1.1",
    versions: ["0.1.1"],
    scenarios: defaultScenarios,
  },
  {
    key: "financial-advisor",
    name: "Financial Advisor",
    description: "Advisory agent that answers portfolio questions with grounding checks per interaction.",
    version: "0.3.0",
    versions: ["0.3.0", "0.2.4"],
    scenarios: defaultScenarios,
  },
  {
    key: "blog-writer",
    name: "Blog Writer",
    description: "Drafts and edits blog posts with a reviewer agent in the loop.",
    version: "0.1.0",
    versions: ["0.1.0"],
    scenarios: defaultScenarios,
  },
  {
    key: "ai-security-agent",
    name: "AI Security Agent",
    description: "Agentic triage of security alerts using third-party inference endpoints.",
    version: "0.1.5",
    versions: ["0.1.5", "0.1.4"],
    scenarios: defaultScenarios,
  },
];

export interface DataSourceTemplate {
  key: string;
  name: string;
  kind: "postgres" | "objectStorage" | "vectorDb" | "restApi" | "webSearch";
  /** Workloads (template keys) that reference this data source in their WDF. */
  usedBy: string[];
}

/** Data sources (DSDF files) the mock repository scan can discover. */
export const DATA_SOURCE_TEMPLATES: DataSourceTemplate[] = [
  { key: "web-search", name: "Web search", kind: "webSearch", usedBy: ["llm-auditor", "youtube-analyst"] },
  { key: "retail-footfall", name: "Retail footfall DB", kind: "postgres", usedBy: ["retail-ai-location-strategy"] },
  { key: "story-assets", name: "Story assets bucket", kind: "objectStorage", usedBy: ["story-teller", "blog-writer"] },
  { key: "portfolio-api", name: "Portfolio API", kind: "restApi", usedBy: ["financial-advisor"] },
  { key: "knowledge-base", name: "Knowledge base vectors", kind: "vectorDb", usedBy: ["financial-advisor", "llm-auditor"] },
  { key: "security-alerts", name: "Security alerts feed", kind: "restApi", usedBy: ["ai-security-agent"] },
];
