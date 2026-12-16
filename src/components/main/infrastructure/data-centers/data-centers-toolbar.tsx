"use client";

import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { useTranslations } from "next-intl";
import { useState } from "react";

export default function DataCentersToolbar() {
  const t = useTranslations("manageDataCenters.toolbar");
  const tCommon = useTranslations("common.listing.toolbar");
  const [search, setSearch] = useState("");

  return (
    <ListingToolbarRoot>
      <ListingToolbarSearch
        value={search}
        onChange={setSearch}
        placeholder={t("searchPlaceholder")}
        clearSearchLabel={tCommon("clearSearch")}
        className="min-w-0 flex-1 basis-full sm:min-w-56 sm:max-w-md sm:basis-auto"
      />
      <ListingToolbarRefresh
        refreshLabel={t("refresh")}
        onClick={() => undefined}
        outlineButtonClassName={appOutlineButtonClass}
      />
    </ListingToolbarRoot>
  );
}