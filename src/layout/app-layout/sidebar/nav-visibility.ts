/** Sidebar nav `key` values hidden temporarily — routes and `navItems` config stay intact. */
export const HIDDEN_SIDEBAR_NAV_KEYS = new Set<string>([
  "myProjects", // legacy key; compartments live under Account
]);

export function isSidebarNavItemVisible(key: string): boolean {
  return !HIDDEN_SIDEBAR_NAV_KEYS.has(key);
}