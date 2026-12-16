export const CHAT_PROMPT_KEYS = [
  "gpu",
  "notebook",
  "invoice",
  "intra",
] as const;

export function autoReplyKey(text: string): string {
  const q = text.toLowerCase();
  if (q.includes("gpu") || q.includes("instance") || q.includes("quota")) {
    return "gpu";
  }
  if (q.includes("notebook") || q.includes("jupyter")) {
    return "notebook";
  }
  if (q.includes("invoice") || q.includes("bill") || q.includes("cost")) {
    return "invoice";
  }
  if (
    q.includes("intra") ||
    q.includes("entra") ||
    q.includes("login") ||
    q.includes("sign in")
  ) {
    return "intra";
  }
  if (q.includes("storage") || q.includes("bucket") || q.includes("volume")) {
    return "storage";
  }
  if (q.includes("ticket") || q.includes("human") || q.includes("agent")) {
    return "ticket";
  }
  return "default";
}