"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { DocArticleId, DocsNavProps } from "./types";

export default function DocsNav({
  groups,
  articles,
  selectedId,
  query,
  onQueryChange,
  onSelect,
}: DocsNavProps) {
  const t = useTranslations("docs");

  const matchesQuery = (id: DocArticleId) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const title = t(`articles.${id}.title`).toLowerCase();
    const summary = t(`articles.${id}.summary`).toLowerCase();
    return title.includes(q) || summary.includes(q);
  };

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      articleIds: group.articleIds.filter((id) =>
        articles.some((article) => article.id === id) && matchesQuery(id),
      ),
    }))
    .filter((group) => group.articleIds.length > 0);

  return (
    <div className="space-y-4">
      <Input
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={t("searchPlaceholder")}
        aria-label={t("searchPlaceholder")}
      />

      {visibleGroups.length === 0 ? (
        <p className="text-muted-foreground-sm">{t("empty")}</p>
      ) : (
        <nav aria-label={t("navLabel")}>
          {visibleGroups.map((group) => (
            <div key={group.id} className="docs-nav-section">
              <p className="docs-nav-group-label">
                {t(`groups.${group.id}`)}
              </p>
              <ul className="docs-nav-group-list">
                {group.articleIds.map((id) => {
                  const active = id === selectedId;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => onSelect(id)}
                        className={cn(
                          "docs-menu-item w-full",
                          active
                            ? "docs-menu-item-active"
                            : "docs-menu-item-inactive",
                        )}
                        aria-current={active ? "page" : undefined}
                      >
                        {t(`articles.${id}.title`)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      )}
    </div>
  );
}
