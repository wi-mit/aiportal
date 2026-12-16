import { NetworkProvider } from "@/components/main/infrastructure/network/hooks/use-network-store";
import type { ReactNode } from "react";

export default function NotebooksLayout({ children }: { children: ReactNode }) {
  return <NetworkProvider>{children}</NetworkProvider>;
}