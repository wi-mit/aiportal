"use client";

import { Button } from "@/components/ui/button";
import { CopyIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { ApiCodeLanguage } from "../lib/api-examples";

interface ApiCodeExampleProps {
  code: string;
  language: ApiCodeLanguage;
  className?: string;
}

export default function ApiCodeExample({
  code,
  language,
  className,
}: ApiCodeExampleProps) {
  const t = useTranslations("aiModels.apiAccess");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={cn(
        "relative min-w-0 overflow-hidden rounded-md border border-gray-200 bg-gray-900 dark:border-gray-700",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-gray-700 px-3 py-2 text-xs text-gray-400">
        <span>{language}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="text-gray-300 hover:text-white"
          aria-label={t("copyCode")}
          onClick={handleCopy}
        >
          <CopyIcon className="size-4" />
        </Button>
      </div>
      <pre className="max-h-96 overflow-auto whitespace-pre-wrap p-4 text-xs leading-5 text-gray-100">
        <code className="block min-w-0 break-all">{code}</code>
      </pre>
      {copied ? (
        <p className="absolute end-3 bottom-2 text-xs text-brand-cyan-400">
          {t("copied")}
        </p>
      ) : null}
    </div>
  );
}
