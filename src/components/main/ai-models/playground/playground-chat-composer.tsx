"use client";

import {
  appCompactOutlineButtonClass,
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyIcon, SendIcon, StopIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

interface PlaygroundChatComposerProps {
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  onCopy: () => void;
  examples: string[];
  className?: string;
}

export default function PlaygroundChatComposer({
  input,
  loading,
  onInputChange,
  onSend,
  onStop,
  onCopy,
  examples,
  className,
}: PlaygroundChatComposerProps) {
  const t = useTranslations("aiModels.playground.chat");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = input.trim().length > 0 && !loading;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  return (
    <div
      className={cn(
        "shrink-0 space-y-2.5 border-t border-gray-200 bg-gray-50/60 p-3 dark:border-gray-800 dark:bg-gray-900/30",
        className,
      )}
    >
      {examples.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground-sm">{t("examplesTitle")}</p>
          <ul className="custom-scrollbar -mx-0.5 flex max-h-28 gap-2 overflow-x-auto overflow-y-hidden pb-0.5 sm:flex-wrap sm:overflow-x-visible sm:max-h-none">
            {examples.map((ex) => (
              <li key={ex} className="min-w-[min(100%,14rem)] shrink-0 sm:min-w-0 sm:max-w-[calc(50%-0.25rem)] sm:flex-1">
                <button
                  type="button"
                  onClick={() => onInputChange(ex)}
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-start text-xs leading-5 font-normal text-gray-700 shadow-theme-xs transition-colors hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-brand-500/40 dark:hover:bg-brand-500/10 dark:hover:text-brand-200"
                >
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex items-end gap-2 rounded-md border border-gray-200 bg-white px-2 py-2 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          rows={1}
          className="max-h-40 min-h-10 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:ring-0"
          placeholder={t("inputPlaceholder")}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (canSend) {
                onSend();
              }
            }
          }}
        />
        <div className="flex shrink-0 items-center gap-1 pb-0.5">
          <Button type="button" variant="ghost" size="sm" className="h-9 px-2" onClick={onCopy}>
            <CopyIcon className="size-4" />
            <span className="sr-only">{t("copy")}</span>
          </Button>
          {loading ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appOutlineButtonClass}
              onClick={onStop}
            >
              <StopIcon className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              className={cn(appPrimaryButtonClass, "h-9 min-w-9 px-2.5")}
              onClick={onSend}
              disabled={!canSend}
              aria-label={t("send")}
            >
              <SendIcon className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}