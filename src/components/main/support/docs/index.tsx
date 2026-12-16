"use client";

import {
  appHeroBrandSecondaryActionClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { DEFAULT_DOC_ARTICLE_ID, DOC_ARTICLES, DOC_NAV_GROUPS, getDocArticle } from "./data";
import DocArticleView from "./doc-article";
import DocsNav from "./docs-nav";
import type { DocArticleId } from "./types";

export default function DocsPage() {
  const t = useTranslations("docs");
  const tSupport = useTranslations("support");
  const tCommon = useTranslations("common");
  const [selectedId, setSelectedId] = useState<DocArticleId>(
    DEFAULT_DOC_ARTICLE_ID,
  );
  const [query, setQuery] = useState("");

  const article = useMemo(() => getDocArticle(selectedId), [selectedId]);

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tSupport("crumb"), href: "/support" },
          { label: t("crumb") },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              nativeButton={false}
              className={appHeroBrandSecondaryActionClass}
              render={<Link href="/faq" />}
            >
              {tSupport("faq.crumb")}
            </Button>
            <Button
              nativeButton={false}
              className={appHeroBrandSecondaryActionClass}
              render={<Link href="/support" />}
            >
              {tSupport("crumb")}
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <ComponentCard title={t("navTitle")} desc={t("navHint")}>
          <DocsNav
            groups={DOC_NAV_GROUPS}
            articles={DOC_ARTICLES}
            selectedId={selectedId}
            query={query}
            onQueryChange={setQuery}
            onSelect={setSelectedId}
          />
        </ComponentCard>

        <ComponentCard
          title={t(`articles.${article.id}.title`)}
          desc={t(`articles.${article.id}.summary`)}
        >
          <DocArticleView article={article} />
        </ComponentCard>
      </div>
    </>
  );
}
