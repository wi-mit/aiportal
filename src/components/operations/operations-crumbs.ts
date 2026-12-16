import type { DashboardHeroCrumb } from "@/components/common/dashboard-page-hero";

export function platformPageCrumbs(
  homeLabel: string,
  pageTitle: string,
): DashboardHeroCrumb[] {
  return [
    { label: homeLabel, href: "/" },
    { label: pageTitle },
  ];
}

export function configurationPageCrumbs(
  homeLabel: string,
  configurationLabel: string,
  pageTitle: string,
): DashboardHeroCrumb[] {
  return [
    { label: homeLabel, href: "/" },
    { label: configurationLabel },
    { label: pageTitle },
  ];
}

export function configurationNestedCrumbs(
  homeLabel: string,
  configurationLabel: string,
  parentLabel: string,
  pageTitle: string,
): DashboardHeroCrumb[] {
  return [
    { label: homeLabel, href: "/" },
    { label: configurationLabel },
    { label: parentLabel },
    { label: pageTitle },
  ];
}
