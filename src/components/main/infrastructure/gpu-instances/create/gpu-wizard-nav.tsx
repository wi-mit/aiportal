"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { WizardStepId } from "../lib/schema";

const GpuWizardNavContext = createContext<{
  goToStep: (step: WizardStepId) => void;
  networkSecurityHint: boolean;
  requestSshSecurityFix: (options?: { preserveSecurityGroup?: boolean }) => void;
  clearNetworkSecurityHint: () => void;
} | null>(null);

export function GpuWizardNavProvider({
  goToStep,
  networkSecurityHint,
  requestSshSecurityFix,
  clearNetworkSecurityHint,
  children,
}: {
  goToStep: (step: WizardStepId) => void;
  networkSecurityHint: boolean;
  requestSshSecurityFix: (options?: { preserveSecurityGroup?: boolean }) => void;
  clearNetworkSecurityHint: () => void;
  children: ReactNode;
}) {
  return (
    <GpuWizardNavContext.Provider
      value={{
        goToStep,
        networkSecurityHint,
        requestSshSecurityFix,
        clearNetworkSecurityHint,
      }}
    >
      {children}
    </GpuWizardNavContext.Provider>
  );
}

export function useGpuWizardNav() {
  return useContext(GpuWizardNavContext);
}