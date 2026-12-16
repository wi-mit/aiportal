"use client";

import { useEffect } from "react";
import AppSidebarToggle from "@/components/common/app-sidebar-toggle";
import UserDropdown from "@/layout/header/user-dropdown";
import AiCloudServicesLauncher from "./ai-cloud-services-launcher";
import HeaderBrandBlock from "./brand-block";
import HeaderRegionSelector from "./region-selector";
import HeaderSearchField from "./search-field";
import HeaderUtilityActions from "./utility-actions";

function HeaderUtilitiesCluster({ className }: { className?: string }) {
  return (
    <div className={className}>
      <HeaderRegionSelector />
      <span className="hidden h-6 w-px shrink-0 bg-white/20 lg:block" aria-hidden />
      <HeaderUtilityActions />
      <UserDropdown tone="onBrand" />
    </div>
  );
}

export default function AppHeader() {
  useEffect(() => {
    const header = document.getElementById("app-admin-header");
    const shell = header?.closest<HTMLElement>('[data-shell="header-full"]');
    if (!header || !shell) {
      return;
    }

    const syncHeaderHeight = () => {
      shell.style.setProperty(
        "--app-header-height",
        `${header.getBoundingClientRect().height}px`,
      );
    };

    syncHeaderHeight();
    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(header);

    return () => observer.disconnect();
  }, []);

  return (
    <header
      id="app-admin-header"
      className="sticky top-0 z-99 w-full shrink-0 border-b border-white/10 bg-brand-nav text-white"
    >
      <div className="flex min-h-[calc(var(--brand-mark-height)*2)] items-center px-3 sm:px-4 lg:grid lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] lg:items-center lg:gap-4 lg:px-6">
        <div className="brand-lockup-cluster flex min-w-0 flex-1 items-center lg:col-start-1 lg:flex-none">
          <AppSidebarToggle tone="onBrand" className="xl:hidden" />
          <AiCloudServicesLauncher />
          <HeaderBrandBlock />
        </div>

        <div className="hidden min-w-0 justify-center px-4 lg:col-start-2 lg:flex xl:px-8">
          <HeaderSearchField className="w-full max-w-2xl" />
        </div>

        <HeaderUtilitiesCluster className="hidden shrink-0 items-center gap-0.5 sm:gap-1 lg:col-start-3 lg:flex lg:gap-3" />
      </div>

      <div className="flex items-center gap-1.5 border-t border-white/10 px-3 py-2 sm:gap-2 sm:px-4 sm:py-2.5 lg:hidden">
        <HeaderSearchField compact className="min-w-0 flex-1" />
        <HeaderUtilitiesCluster className="flex shrink-0 items-center gap-0.5 sm:gap-1" />
      </div>
    </header>
  );
}