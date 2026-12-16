"use client";

import { createContext, useContext, type ReactNode } from "react";

export type GpuWizardPresentation = "tabs" | "accordion";

const GpuWizardPresentationContext = createContext<GpuWizardPresentation>("tabs");

export function GpuWizardPresentationProvider({
  value,
  children,
}: {
  value: GpuWizardPresentation;
  children: ReactNode;
}) {
  return (
    <GpuWizardPresentationContext.Provider value={value}>
      {children}
    </GpuWizardPresentationContext.Provider>
  );
}

export function useGpuWizardPresentation() {
  return useContext(GpuWizardPresentationContext);
}

const accordionPrimaryClassName =
  "border-0 bg-transparent shadow-none dark:bg-transparent [&>div]:p-0";

const accordionNestedClassName =
  "border-gray-200 bg-white shadow-none dark:border-gray-800 dark:bg-white/3";

export function usePrimarySectionCardProps(
  title: string,
  description?: string,
): { title?: string; description?: string; className?: string; compact?: boolean } {
  const presentation = useGpuWizardPresentation();
  if (presentation !== "accordion") {
    return { title, description };
  }
  return {
    title: undefined,
    description: undefined,
    className: accordionPrimaryClassName,
    compact: true,
  };
}

export function useNestedSectionCardProps(
  title: string,
): { title: string; className: string; compact: boolean } {
  const presentation = useGpuWizardPresentation();
  if (presentation !== "accordion") {
    return { title, className: "", compact: false };
  }
  return { title, className: accordionNestedClassName, compact: true };
}