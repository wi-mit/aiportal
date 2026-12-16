"use client";

import { SearchIcon, XIcon } from "@/icons";
import { cn } from "@/utils";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { buildHeaderSearchHits, type HeaderSearchHit } from "./search-catalog";

interface HeaderSearchFieldProps {
  className?: string;
  /** Shorter placeholder and height for the mobile search row */
  compact?: boolean;
}

export default function HeaderSearchField({
  className,
  compact = false,
}: HeaderSearchFieldProps) {
  const t = useTranslations("header");
  const placeholder = compact ? t("searchPlaceholderShort") : t("searchPlaceholder");
  const tSidebar = useTranslations("sidebar.items");
  const router = useRouter();
  const inputId = useId();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const hits = useMemo(
    () =>
      buildHeaderSearchHits(
        query,
        (key) => tSidebar(key),
        (kind) => t(`search.${kind}`),
        (value) => t("search.searchInstances", { query: value }),
      ),
    [query, t, tSidebar],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointer);
    return () => document.removeEventListener("mousedown", handlePointer);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const goTo = (hit: HeaderSearchHit) => {
    setOpen(false);
    router.push(hit.href);
  };

  const submitFirst = () => {
    if (hits[0]) {
      goTo(hits[0]);
      return;
    }
    const q = query.trim();
    setOpen(false);
    router.push(
      q
        ? `/infrastructure/gpu-instances?q=${encodeURIComponent(q)}`
        : "/infrastructure/gpu-instances",
    );
  };

  const pages = hits.filter((hit) => hit.group === "pages");
  const resources = hits.filter((hit) => hit.group === "resources");

  return (
    <div ref={rootRef} className={cn("relative w-full min-w-0", className)}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitFirst();
        }}
      >
        <label className="sr-only" htmlFor={inputId}>
          {t("searchPlaceholder")}
        </label>
        <div
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-3 sm:gap-3 sm:px-4",
            compact ? "h-9" : "h-10",
            "bg-white/10 transition-colors",
            "focus-within:bg-white/14",
          )}
        >
          <SearchIcon className="size-4 shrink-0 text-white/70" aria-hidden />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listId}
            placeholder={placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setOpen(true);
                setActiveIndex((index) => Math.min(index + 1, Math.max(hits.length - 1, 0)));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
              }
              if (event.key === "Escape") {
                setOpen(false);
                inputRef.current?.blur();
              }
            }}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm font-normal text-white shadow-none outline-hidden ring-0 placeholder:text-white/45 focus:ring-0 focus-visible:ring-0"
          />
          {query ? (
            <button
              type="button"
              className="rounded-md p-0.5 text-white/55 hover:text-white"
              aria-label={t("search.clear")}
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              <XIcon className="size-4" />
            </button>
          ) : (
            <kbd
              className={cn(
                "hidden shrink-0 items-center gap-1 text-xs font-medium text-white/55",
                compact ? "md:inline-flex" : "sm:inline-flex",
              )}
            >
              <span>⌘</span>
              <span>K</span>
            </kbd>
          )}
        </div>
      </form>

      {open ? (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-99999 overflow-hidden rounded-md border border-gray-200 bg-white shadow-theme-lg dark:border-gray-800 dark:bg-surface-elevated-dark"
        >
          {hits.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">{t("search.noResults")}</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-2">
              {pages.length ? (
                <li className="px-3 pb-1 pt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t("search.pages")}
                </li>
              ) : null}
              {pages.map((hit) => {
                const index = hits.indexOf(hit);
                return (
                  <SearchHitButton
                    key={hit.id}
                    hit={hit}
                    active={index === activeIndex}
                    onHover={() => setActiveIndex(index)}
                    onSelect={() => goTo(hit)}
                  />
                );
              })}
              {resources.length ? (
                <li className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t("search.resources")}
                </li>
              ) : null}
              {resources.map((hit) => {
                const index = hits.indexOf(hit);
                return (
                  <SearchHitButton
                    key={hit.id}
                    hit={hit}
                    active={index === activeIndex}
                    onHover={() => setActiveIndex(index)}
                    onSelect={() => goTo(hit)}
                  />
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

function SearchHitButton({
  hit,
  active,
  onHover,
  onSelect,
}: {
  hit: HeaderSearchHit;
  active: boolean;
  onHover: () => void;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        role="option"
        aria-selected={active}
        className={cn(
          "flex w-full flex-col items-start gap-0.5 px-3 py-2 text-start text-sm",
          active
            ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200"
            : "text-gray-800 hover:bg-gray-50 dark:text-white/90 dark:hover:bg-white/5",
        )}
        onMouseEnter={onHover}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onSelect}
      >
        <span className="font-medium">{hit.title}</span>
        {hit.subtitle ? (
          <span className="text-xs text-muted-foreground">{hit.subtitle}</span>
        ) : null}
      </button>
    </li>
  );
}
