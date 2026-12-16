"use client";

import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { listingToolbarControlClass } from "@/components/common/listing/listing-classes";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";

function FilterField({ value, ariaLabel }: { value: string; ariaLabel: string }) {
  return (
    <div className="w-full min-w-36 shrink-0 sm:w-40">
      <button
        type="button"
        className={cn(
          listingToolbarControlClass,
          "inline-flex w-full items-center justify-between gap-2 px-3",
        )}
        aria-label={ariaLabel}
      >
        <span className="truncate font-semibold text-brand-emphasis">
          {value}
        </span>
        <ChevronDownIcon
          className="size-4 shrink-0 text-gray-400 rtl:rotate-180"
          aria-hidden
        />
      </button>
    </div>
  );
}

export default function InstancesToolbar() {
  const t = useTranslations("manageElasticInstances.toolbar");
  const tCommon = useTranslations("common.listing.toolbar");
  const [search, setSearch] = useState("");

  return (
    <div className="mb-4 space-y-3">
      <ListingToolbarRoot>
        <ListingToolbarSearch
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
          clearSearchLabel={tCommon("clearSearch")}
          className="min-w-0 flex-1 basis-full lg:min-w-56 lg:basis-64"
        />

        <FilterField value={t("statusValue")} ariaLabel={t("statusAria")} />
        <FilterField value={t("typeValue")} ariaLabel={t("typeAria")} />
        <FilterField value={t("regionValue")} ariaLabel={t("regionAria")} />

        <ListingToolbarRefresh
          refreshLabel={t("refresh")}
          onClick={() => undefined}
          outlineButtonClassName={appOutlineButtonClass}
        />
      </ListingToolbarRoot>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground-sm">
          {t("selectedCount")}
        </span>
        <button
          type="button"
          className={cn(
            listingToolbarControlClass,
            "inline-flex min-w-28 items-center justify-between gap-2 px-3 font-semibold text-brand-emphasis",
          )}
        >
          {t("actions")}
          <ChevronDownIcon
            className="size-4 shrink-0 text-gray-400 rtl:rotate-180"
            aria-hidden
          />
        </button>
      </div>
    </div>
  );
}