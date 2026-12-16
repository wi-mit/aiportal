import {
  isAiModelsCatalogActive,
  isAiModelsPlaygroundActive,
  isAiModelsSectionActive,
  isDeploymentsNavActive,
  isEndpointsNavActive,
  isModelServingNavActive,
} from "@/components/main/ai-models/lib/routes";
import type { SubItem } from "./types";

export function isPathActive(path: string | undefined, pathname: string) {
  if (!path) {
    return false;
  }

  if (path === "/") {
    return pathname === "/";
  }

  if (path === "/ai-settings") {
    return pathname.startsWith("/ai-settings");
  }

  return pathname === path || pathname.startsWith(`${path}/`);
}

export function isNavSubItemActive(path: string | undefined, pathname: string): boolean {
  if (!path) {
    return false;
  }

  if (path === "/ai-models") {
    return isAiModelsCatalogActive(pathname);
  }
  if (path === "/ai-models/playground") {
    return isAiModelsPlaygroundActive(pathname);
  }
  if (path === "/ai-models/my-models") {
    return (
      pathname === "/ai-models/my-models" ||
      pathname.startsWith("/ai-models/my-models/") ||
      isDeploymentsNavActive(pathname) ||
      isEndpointsNavActive(pathname)
    );
  }
  if (path === "/ai-models/agentic-harness") {
    return isModelServingNavActive(pathname);
  }
  if (path === "/ai-models/managed-ai") {
    return pathname === "/ai-models/managed-ai" || pathname.startsWith("/ai-models/managed-ai/");
  }
  if (path === "/ai-models/deployments") {
    return isDeploymentsNavActive(pathname) || isEndpointsNavActive(pathname);
  }
  if (path === "/ai-models/endpoints") {
    return isAiModelsSectionActive(pathname, "endpoints");
  }
  if (path.startsWith("/ai-models/")) {
    const section = path.replace("/ai-models/", "");
    return isAiModelsSectionActive(pathname, section);
  }

  if (path === "/support") {
    return pathname === "/support";
  }

  if (path === "/billing") {
    return pathname === "/billing";
  }

  return isPathActive(path, pathname);
}

export function subItemsContainActivePath(
  subItems: SubItem[] | undefined,
  pathname: string,
): boolean {
  if (!subItems?.length) {
    return false;
  }

  return subItems.some((subItem) => {
    if (subItem.separator) {
      return false;
    }
    if (subItem.subItems?.length) {
      return subItemsContainActivePath(subItem.subItems, pathname);
    }
    return isNavSubItemActive(subItem.path, pathname);
  });
}
