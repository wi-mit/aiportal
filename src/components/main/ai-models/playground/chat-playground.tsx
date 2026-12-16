"use client";

import {
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChatIcon } from "@/icons";
import { AI_HISTORY_CHAR_BUDGET, AI_MAX_MESSAGES, AI_MAX_OUTPUT_TOKENS } from "@/lib/ai/wire";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { AiChatClientError, streamAiChat } from "../lib/ai-chat-client";
import {
  buildUsageStats,
  buildUsageStatsFromTokens,
  delayMs,
  simulateChatResponse,
  streamTypeText,
} from "../lib/playground-simulator";
import type {
  AiModel,
  PlaygroundChatMessage,
  PlaygroundSettingsState,
  SimulatedUsageStats,
} from "../mock/types";
import PlaygroundChatComposer from "./playground-chat-composer";
import PlaygroundChatHeader from "./playground-chat-header";
import PlaygroundSystemPrompt from "./playground-system-prompt";
import PlaygroundTypingIndicator, { PlaygroundTypingInline } from "./playground-typing-indicator";

interface ChatPlaygroundProps {
  model: AiModel;
  settings: PlaygroundSettingsState;
  onSettingsChange: (next: PlaygroundSettingsState) => void;
  onStats: (stats: SimulatedUsageStats | null) => void;
  onOpenApiUsage: () => void;
  /** Override playground mock text (e.g. deployment-bound simulator). */
  simulateReply?: (
    model: AiModel,
    prompt: string,
    settings: PlaygroundSettingsState,
  ) => string;
  /** When set, performs a real inference request instead of simulated delay + mock text. */
  fetchReply?: (
    model: AiModel,
    prompt: string,
    settings: PlaygroundSettingsState,
  ) => Promise<{ reply: string; stats: SimulatedUsageStats }>;
  onTurnComplete?: (payload: {
    prompt: string;
    reply: string;
    stats: SimulatedUsageStats;
  }) => void;
  examplePrompts?: string[];
  disableMockFailure?: boolean;
  apiUsageActionLabel?: string;
  /**
   * Answer with the real AI provider configured on the server (`/api/ai/chat`) instead of the
   * built-in simulator. Replies stream in as they are generated.
   */
  liveChat?: boolean;
}

/** Newest messages that fit the history budget, so long chats never overflow the model context. */
function buildHistory(messages: PlaygroundChatMessage[]) {
  const usable = messages.filter(
    (m): m is PlaygroundChatMessage & { role: "user" | "assistant" } =>
      m.role !== "system" && m.content.trim().length > 0,
  );
  const picked: { role: "user" | "assistant"; content: string }[] = [];
  let used = 0;
  for (let i = usable.length - 1; i >= 0 && picked.length < AI_MAX_MESSAGES; i -= 1) {
    const { role, content } = usable[i];
    if (picked.length > 0 && used + content.length > AI_HISTORY_CHAR_BUDGET) {
      break;
    }
    used += content.length;
    picked.unshift({ role, content });
  }
  // Providers expect the conversation to start with a user turn.
  while (picked.length > 1 && picked[0].role !== "user") {
    picked.shift();
  }
  return picked;
}

export default function ChatPlayground({
  model,
  settings,
  onSettingsChange,
  onStats,
  onOpenApiUsage,
  simulateReply,
  fetchReply,
  onTurnComplete,
  examplePrompts,
  disableMockFailure,
  apiUsageActionLabel,
  liveChat = false,
}: ChatPlaygroundProps) {
  const t = useTranslations("aiModels.playground.chat");
  const tAi = useTranslations("aiChat");
  const tCommon = useTranslations("common");
  const tIface = useTranslations("aiModels.playground.selector.interfaces");
  const interfaceLabel = tIface(model.playgroundInterface);
  const [messages, setMessages] = useState<PlaygroundChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newConversationOpen, setNewConversationOpen] = useState(false);
  const cancelRef = useRef({ cancelled: false });
  const abortRef = useRef<AbortController | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  // Follow the newest text, unless the user scrolled up to read earlier messages.
  const stickToBottomRef = useRef(true);

  // Leaving the page (or switching tabs) must not leave a model call running in the background.
  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading, error]);

  function handleScroll() {
    const el = scrollRef.current;
    if (el) {
      stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    }
  }

  const examples =
    examplePrompts ??
    model.documentation?.examplePrompts ??
    [t("exampleOne"), t("exampleTwo"), t("exampleThree")];

  const showSystemPrompt = Boolean(model.playgroundParameters?.systemInstructions);

  function patchSettings(partial: Partial<PlaygroundSettingsState>) {
    onSettingsChange({ ...settings, ...partial });
  }

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || loading) {
      if (!trimmed) {
        setError(t("emptyPrompt"));
      }
      return;
    }
    setError(null);
    cancelRef.current = { cancelled: false };
    const userMsg = {
      id: crypto.randomUUID(),
      role: "user" as const,
      content: trimmed,
    };
    stickToBottomRef.current = true;
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    onStats(null);

    if (liveChat) {
      await runLiveTurn(trimmed, userMsg);
      return;
    }

    try {
      let reply: string;
      let turnStats: SimulatedUsageStats;

      if (fetchReply) {
        const fetched = await fetchReply(model, trimmed, settings);
        if (cancelRef.current.cancelled) {
          return;
        }
        reply = fetched.reply;
        turnStats = fetched.stats;
      } else {
        if (!disableMockFailure && Math.random() < 0.03) {
          throw new Error("mock_failure");
        }
        await delayMs(600 + trimmed.length * 2, cancelRef.current);
        reply = simulateReply
          ? simulateReply(model, trimmed, settings)
          : simulateChatResponse(model, trimmed, settings);
        turnStats = buildUsageStats(model, trimmed, reply);
      }

      const assistantId = crypto.randomUUID();
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant" as const,
          content: "",
          modelId: model.id,
          modelName: model.name,
        },
      ]);

      const visibleReply = await streamTypeText(
        reply,
        (partial) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: partial } : m,
            ),
          );
        },
        cancelRef.current,
        { streaming: settings.streaming },
      );

      const finalReply = visibleReply || reply;
      onStats(turnStats);
      if (!cancelRef.current.cancelled) {
        onTurnComplete?.({ prompt: trimmed, reply: finalReply || reply, stats: turnStats });
      }
    } catch {
      if (cancelRef.current.cancelled) {
        return;
      }
      setError(t("error"));
    } finally {
      setLoading(false);
    }
  }

  async function runLiveTurn(prompt: string, userMsg: PlaygroundChatMessage) {
    const controller = new AbortController();
    abortRef.current = controller;
    const assistantId = crypto.randomUUID();
    const startedAt = performance.now();
    const showProgressively = settings.streaming;
    let reply = "";

    // Adds the assistant bubble on first call, then keeps updating it.
    const publish = (content: string) => {
      setMessages((prev) =>
        prev.some((m) => m.id === assistantId)
          ? prev.map((m) => (m.id === assistantId ? { ...m, content } : m))
          : [
              ...prev,
              {
                id: assistantId,
                role: "assistant" as const,
                content,
                modelId: model.id,
                modelName: model.name,
              },
            ],
      );
    };

    try {
      const usage = await streamAiChat({
        request: {
          messages: buildHistory([...messages, userMsg]),
          modelId: model.id,
          modelName: model.name,
          systemPrompt: settings.systemInstructions,
          temperature: settings.temperature,
          maxTokens: Math.min(settings.maxOutputTokens, AI_MAX_OUTPUT_TOKENS),
          // Some providers reject temperature and top_p together, so only send a non-default top_p.
          topP: settings.topP > 0 && settings.topP < 1 ? settings.topP : undefined,
          json: settings.responseFormat === "json",
        },
        signal: controller.signal,
        onText: (chunk) => {
          reply += chunk;
          if (showProgressively) {
            publish(reply);
          }
        },
      });

      if (!reply.trim()) {
        setError(tAi("errors.empty"));
        return;
      }
      if (!showProgressively) {
        publish(reply);
      }

      const estimated = buildUsageStats(model, prompt, reply);
      const real = usage && usage.inputTokens + usage.outputTokens > 0 ? usage : null;
      const stats = buildUsageStatsFromTokens(
        model,
        real?.inputTokens ?? estimated.inputTokens,
        real?.outputTokens ?? estimated.outputTokens,
        { responseTimeMs: Math.round(performance.now() - startedAt), simulated: false },
      );
      onStats(stats);
      onTurnComplete?.({ prompt, reply, stats });
    } catch (error) {
      // Keep whatever was generated so far, whether the user stopped it or the stream failed.
      if (reply.trim() && !showProgressively) {
        publish(reply);
      }
      if (controller.signal.aborted) {
        return;
      }
      const code = error instanceof AiChatClientError ? error.code : "network";
      setError(tAi(`errors.${code}` as "errors.network"));
    } finally {
      // Only the current turn may clear the loading state (Stop already did it for a cancelled one).
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }

  function handleStop() {
    cancelRef.current.cancelled = true;
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  }

  function clearConversation() {
    setMessages([]);
    setError(null);
    onStats(null);
    setNewConversationOpen(false);
  }

  function handleNewConversation() {
    if (messages.length > 0) {
      setNewConversationOpen(true);
      return;
    }
    clearConversation();
  }

  async function copyLastAssistant() {
    const last = [...messages].reverse().find((m) => m.role === "assistant");
    if (last) {
      await navigator.clipboard.writeText(last.content);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <Dialog open={newConversationOpen} onOpenChange={setNewConversationOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("newConversationDialogTitle")}</DialogTitle>
            <DialogDescription>{t("newConversationConfirm")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              className={appOutlineButtonClass}
              onClick={() => setNewConversationOpen(false)}
            >
              {tCommon("cancel")}
            </Button>
            <Button
              type="button"
              variant="brand"
              className={appPrimaryButtonClass}
              onClick={clearConversation}
            >
              {t("clear")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PlaygroundChatHeader
        model={model}
        interfaceLabel={interfaceLabel}
        onNewConversation={handleNewConversation}
        onApiUsage={onOpenApiUsage}
        apiUsageLabel={apiUsageActionLabel}
      />


      <PlaygroundSystemPrompt
        value={settings.systemInstructions}
        onChange={(v) => patchSettings({ systemInstructions: v })}
        enabled={showSystemPrompt}
      />

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto custom-scrollbar"
      >
        <div className="flex flex-col gap-4 p-4 sm:p-5">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-md bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-200">
                <ChatIcon className="size-6" aria-hidden />
              </span>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white/90">
                {t("emptyTitle")}
              </h2>
              <p className="max-w-md text-sm leading-6 text-muted-foreground-sm">
                {t("emptyState")}
              </p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isStreamingAssistant =
                loading &&
                msg.role === "assistant" &&
                index === messages.length - 1;
              return (
                <article
                  key={msg.id}
                  className={cn(
                    "max-w-[92%] rounded-md px-4 py-2.5 text-sm leading-6 shadow-theme-xs",
                    msg.role === "user"
                      ? "ms-auto bg-brand-500 text-white"
                      : "border border-gray-200 bg-gray-50 text-gray-800 dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-100",
                  )}
                >
                  <p className="whitespace-pre-wrap">
                    {msg.content}
                    {isStreamingAssistant && !liveChat ? (
                      <span
                        className="ms-0.5 inline-block h-[1em] w-0.5 animate-pulse bg-current align-[-0.15em] opacity-70"
                        aria-hidden
                      />
                    ) : null}
                  </p>
                  {isStreamingAssistant && liveChat ? <PlaygroundTypingInline /> : null}
                  {msg.role === "assistant" && msg.modelName && !isStreamingAssistant ? (
                    <p className="mt-2 text-xs text-muted-foreground-xs">
                      {t("attribution", { model: msg.modelName })}
                    </p>
                  ) : null}
                </article>
              );
            })
          )}
          {loading && messages[messages.length - 1]?.role === "user" ? (
            liveChat ? (
              <PlaygroundTypingIndicator />
            ) : (
              <p className="text-muted-foreground-sm" role="status" aria-live="polite">
                {t("loading")}
              </p>
            )
          ) : null}
          {error ? (
            <p className="text-sm text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>

      <PlaygroundChatComposer
        input={input}
        loading={loading}
        onInputChange={setInput}
        onSend={() => void handleSend()}
        onStop={handleStop}
        onCopy={() => void copyLastAssistant()}
        examples={messages.length === 0 ? examples.slice(0, 3) : []}
      />
    </div>
  );
}