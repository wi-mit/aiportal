"use client";

import { cn } from "@/utils";
import { useTranslations } from "next-intl";

function TypingDots() {
  return (
    <span className="flex items-center gap-1" aria-hidden>
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1.5 animate-bounce rounded-full bg-brand-500 motion-reduce:animate-pulse dark:bg-brand-300"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

/**
 * Assistant bubble shown while the model is working and hasn't produced any text yet, so the
 * user can tell an answer is on its way.
 */
export default function PlaygroundTypingIndicator({ className }: { className?: string }) {
  const t = useTranslations("aiChat");

  return (
    <article
      role="status"
      aria-live="polite"
      className={cn(
        "flex w-fit max-w-[92%] items-center gap-2.5 rounded-md border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-600 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-300",
        className,
      )}
    >
      <TypingDots />
      <span>{t("typing")}</span>
    </article>
  );
}

/** Small "Typing…" row under a partly written answer, so a pause between chunks still looks alive. */
export function PlaygroundTypingInline({ className }: { className?: string }) {
  const t = useTranslations("aiChat");

  return (
    <span
      role="status"
      className={cn(
        "mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400",
        className,
      )}
    >
      <TypingDots />
      {t("typing")}
    </span>
  );
}
