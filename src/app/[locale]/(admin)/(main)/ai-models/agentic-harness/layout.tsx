import { HarnessDeploymentsProvider } from "@/components/main/ai-models/model-serving/harness/hooks/use-harness-deployments-store";
import { NetworkProvider } from "@/components/main/infrastructure/network/hooks/use-network-store";
import type { ReactNode } from "react";

export default function ModelServingLayout({ children }: { children: ReactNode }) {
  return (
    <NetworkProvider>
      <HarnessDeploymentsProvider>{children}</HarnessDeploymentsProvider>
    </NetworkProvider>
  );
}