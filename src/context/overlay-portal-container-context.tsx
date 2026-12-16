"use client";

import {
  createContext,
  useContext,
  type ReactNode,
  useMemo,
  useState,
} from "react";

const OverlayPortalContainerContext = createContext<HTMLElement | null>(null);

export function useOverlayPortalContainer(): HTMLElement | null {
  return useContext(OverlayPortalContainerContext);
}

export function OverlayPortalContainerProvider({
  container,
  children,
}: {
  container: HTMLElement | null;
  children: ReactNode;
}) {
  const value = useMemo(() => container, [container]);
  return (
    <OverlayPortalContainerContext.Provider value={value}>
      {children}
    </OverlayPortalContainerContext.Provider>
  );
}

export function useOverlayPortalContainerState() {
  return useState<HTMLElement | null>(null);
}