"use client";

import {
  appHeroBrandSecondaryActionClass,
  appHeroPrimaryActionClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { FAQ_ITEM_IDS } from "./data";
import FaqAccordion from "./faq-accordion";

export default function FaqPage() {
  const t = useTranslations("support.faq");
  const tSupport = useTranslations("support");
  const tCommon = useTranslations("common");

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
              className={appHeroPrimaryActionClass}
              render={<Link href="/support/chat" />}
            >
              {tSupport("chat.openChat")}
            </Button>
            <Button
              nativeButton={false}
              className={appHeroBrandSecondaryActionClass}
              render={<Link href="/docs" />}
            >
              {tSupport("docsCrumb")}
            </Button>
          </div>
        }
      />

      <div className="space-y-6">
        <ComponentCard title={t("listTitle")} desc={t("listHint")}>
          <FaqAccordion itemIds={FAQ_ITEM_IDS} />
        </ComponentCard>
        <ComponentCard
          title={tSupport("chat.faqCtaTitle")}
          desc={tSupport("chat.faqCtaDescription")}
        >
          <Button
            nativeButton={false}
            className={appHeroPrimaryActionClass}
            render={<Link href="/support/chat" />}
          >
            {tSupport("chat.openChat")}
          </Button>
        </ComponentCard>
      </div>
    </>
  );
}
