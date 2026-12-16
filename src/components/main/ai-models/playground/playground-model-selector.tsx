"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "@/icons";
import { cn } from "@/utils";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { getPlaygroundEligibleModels } from "../mock/catalog";
import { getProvider } from "../mock/providers";
import type { AiModel } from "../mock/types";

interface PlaygroundModelSelectorProps {
  modelId: string;
  onModelIdChange: (id: string) => void;
  className?: string;
  compact?: boolean;
}

export default function PlaygroundModelSelector({
  modelId,
  onModelIdChange,
  className,
  compact = false,
}: PlaygroundModelSelectorProps) {
  const t = useTranslations("aiModels.playground.selector");
  const [query, setQuery] = useState("");
  const eligible = useMemo(() => getPlaygroundEligibleModels(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return eligible;
    }
    return eligible.filter((m) => {
      const provider = getProvider(m.providerId)?.name.toLowerCase() ?? "";
      return (
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        provider.includes(q)
      );
    });
  }, [eligible, query]);

  const selected = eligible.find((m) => m.id === modelId) ?? eligible[0];
  const options =
    filtered.length > 0 ? filtered : selected ? [selected] : [];

  return (
    <div
      className={cn(
        compact ? "grid gap-3 sm:grid-cols-1" : "space-y-3 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-center sm:gap-3 sm:space-y-0",
        className,
      )}
    >
      <div className="relative min-w-0">
        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search")}
          className="h-10 rounded-md ps-9"
          aria-label={t("search")}
        />
      </div>
      <Select value={selected?.id} onValueChange={(v) => v && onModelIdChange(v)}>
        <SelectTrigger className="h-10 w-full min-w-0 rounded-md">
          <SelectValue placeholder={t("placeholder")} />
        </SelectTrigger>
        <SelectContent>
          {options.map((model) => (
            <SelectItem key={model.id} value={model.id}>
              <ModelOptionLabel model={model} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ModelOptionLabel({ model }: { model: AiModel }) {
  const provider = getProvider(model.providerId);
  return (
    <span className="flex flex-col text-start">
      <span className="font-medium">{model.name}</span>
      <span className="text-xs text-gray-500">
        {provider?.name} · {model.playgroundInterface}
      </span>
    </span>
  );
}
