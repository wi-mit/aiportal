import type { HarnessId } from "@/components/main/paas-journeys/mock/harness-catalog";

const CHAT_ANSWERS: Record<string, string> = {
  "explain how gpu cloud infrastructure helps ai applications.":
    "GPU cloud infrastructure provides on-demand accelerators for training and inference. Teams can scale capacity by workload, place inference closer to users, and avoid upfront hardware purchases while keeping operational governance in the portal.",
};

export function simulateHarnessChatResponse(harnessId: HarnessId, prompt: string): string {
  const normalized = prompt.trim().toLowerCase().replace(/\s+/g, " ");
  if (CHAT_ANSWERS[normalized]) {
    return `${CHAT_ANSWERS[normalized]}\n\n— References below are drawn from your configured knowledge sources.`;
  }
  if (normalized.includes("gpu") || normalized.includes("cloud")) {
    return "GPU-backed AI applications benefit from elastic capacity, faster iteration on models, and centralized monitoring.";
  }
  return `Harness (${harnessId}) processed your request.\n\n— Search references below support this answer.`;
}

export function illustrativeSearchReferences(prompt: string): string[] {
  const topic = prompt.slice(0, 40) || "AI infrastructure";
  return [
    `Knowledge source · Platform documentation — ${topic}`,
    `Knowledge source · Architecture overview`,
  ];
}

export function simulateHarnessVoiceTranscript(input: string): string {
  return input.trim() || "Hello, I would like help understanding GPU cloud options.";
}

export function simulateHarnessVoiceReply(transcript: string): string {
  return `Voice response for: "${transcript.slice(0, 80)}${transcript.length > 80 ? "…" : ""}". Review the transcript and configured TTS settings for audio output.`;
}

export function simulateHarnessCodingResult(prompt: string): string {
  if (prompt.toLowerCase().includes("sum") && prompt.toLowerCase().includes("list")) {
    return `def sum_list(values: list[float]) -> float:\n    return sum(values)\n\n# Review in your CI pipeline before running in production.`;
  }
  return `# Coding harness result\n# Task: ${prompt.slice(0, 120)}\n# Validate in your repository workflow before production use.`;
}

export function estimateHarnessTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}