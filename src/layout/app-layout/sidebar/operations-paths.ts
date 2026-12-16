import type { NavItem, SubItem } from "./types";

type PathEntry = readonly [string, string];

const collectPathKeys = (entries: (NavItem | SubItem)[]): PathEntry[] =>
  entries.flatMap((entry) => [
    ...(entry.path ? [[entry.path, entry.key] as const] : []),
    ...collectPathKeys(entry.subItems ?? []),
  ]);

/** Route → sidebar translation key for operations placeholder pages. */
export function buildOperationsPathKeys(items: NavItem[]): Record<string, string> {
  return Object.fromEntries(collectPathKeys(items));
}
