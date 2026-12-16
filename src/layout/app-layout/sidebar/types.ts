import React from "react";

export type MenuType = "main" | "support" | "others";

export interface SubItem {
  key: string;
  path?: string;
  /** Renders a horizontal rule in the submenu (no link). */
  separator?: boolean;
  pro?: boolean;
  new?: boolean;
  comingSoon?: boolean;
  target?: string;
  caret?: boolean;
  subItems?: SubItem[];
}

export interface NavItem {
  key: string;
  icon: React.ReactNode;
  path?: string;
  new?: boolean;
  /** Shows a “Coming soon” badge; link remains available for top-level items. */
  comingSoon?: boolean;
  target?: string;
  caret?: boolean;
  /** Keep this submenu open by default in the sidebar. */
  defaultOpen?: boolean;
  subItems?: SubItem[];
}
