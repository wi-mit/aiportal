"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import { useTranslations } from "next-intl";

interface EndpointsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
}

export default function EndpointsToolbar({
  search,
  onSearchChange,
  onRefresh,
}: EndpointsToolbarProps) {
  const t = useTranslations("aiModels.endpoints.listing");
  const tCommon = useTranslations("common.listing.toolbar");

  return (
    <ListingToolbarRoot>
      <ListingToolbarSearch
        value={search}
        onChange={onSearchChange}
        placeholder={t("searchPlaceholder")}
        clearSearchLabel={tCommon("clearSearch")}
      />
      <ListingToolbarRefresh
        refreshLabel={t("refresh")}
        onClick={onRefresh}
        outlineButtonClassName={appOutlineButtonClass}
      />
    </ListingToolbarRoot>
  );
}