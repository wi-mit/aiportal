"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { DocArticleViewProps } from "./types";

export default function DocArticleView({ article }: DocArticleViewProps) {
  const t = useTranslations("docs");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-4 dark:border-gray-800">
        <Badge variant="light" color="primary" size="sm">
          {t(`groups.${article.groupId}`)}
        </Badge>
        <span className="text-muted-foreground-xs text-xs">
          {t("updated", { date: t(`articles.${article.id}.updated`) })}
        </span>
      </div>

      <ol className="space-y-4">
        {article.sections.map((sectionId, index) => (
          <li
            key={sectionId}
            className="rounded-md border border-gray-200 bg-gray-50/60 p-4 dark:border-gray-800 dark:bg-white/2"
          >
            <div className="flex gap-3">
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-500 dark:bg-brand-500/15 dark:text-brand-200"
                aria-hidden
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <h4 className="text-sm font-semibold text-gray-800 dark:text-white/90">
                  {t(`articles.${article.id}.sections.${sectionId}.heading`)}
                </h4>
                <p className="text-muted-foreground-sm text-sm leading-6">
                  {t(`articles.${article.id}.sections.${sectionId}.body`)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}