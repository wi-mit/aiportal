import { ManagedAiProvider } from "@/components/main/ai-models/managed-ai/hooks/use-managed-ai-store";
import type { ReactNode } from "react";

export default function ManagedAiLayout({ children }: { children: ReactNode }) {
  return <ManagedAiProvider>{children}</ManagedAiProvider>;
}