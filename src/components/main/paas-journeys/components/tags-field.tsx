"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface TagsFieldProps {
  /** Tags as `key=value` strings. */
  value: string[];
  onChange: (next: string[]) => void;
  id?: string;
  className?: string;
}

const TAG_PATTERN = /^[A-Za-z0-9_.-]{1,64}=[^=]{1,128}$/;

export default function TagsField({ value, onChange, id, className }: TagsFieldProps) {
  const t = useTranslations("paasJourneys.tags");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  function add() {
    const tag = draft.trim().replace(/\s*=\s*/, "=");
    if (!tag) {
      return;
    }
    if (!TAG_PATTERN.test(tag)) {
      setError(t("invalid"));
      return;
    }
    const key = tag.split("=")[0];
    onChange([...value.filter((existing) => existing.split("=")[0] !== key), tag]);
    setDraft("");
    setError(null);
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap gap-2">
        {value.length === 0 ? (
          <p className="text-muted-foreground-xs">{t("empty")}</p>
        ) : (
          value.map((tag) => (
            <Badge key={tag} variant="light" color="gray" size="sm">
              {tag}
              <button
                type="button"
                className="ms-1 text-gray-500 hover:text-gray-800"
                onClick={() => onChange(value.filter((existing) => existing !== tag))}
                aria-label={t("remove", { tag })}
              >
                ×
              </button>
            </Badge>
          ))
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          id={id}
          value={draft}
          placeholder={t("placeholder")}
          className="min-w-48 flex-1"
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            setDraft(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
        />
        <Button
          type="button"
          className={appCompactOutlineButtonClass}
          disabled={!draft.trim()}
          onClick={add}
        >
          {t("add")}
        </Button>
      </div>
      {error ? <p className="text-xs text-brand-magenta-500">{error}</p> : null}
    </div>
  );
}
