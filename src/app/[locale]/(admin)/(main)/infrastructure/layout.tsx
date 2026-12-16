import { NetworkProvider } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { StorageProvider } from "@/components/main/infrastructure/storage/hooks/use-storage-store";
import type { ReactNode } from "react";

export default function InfrastructureLayout({ children }: { children: ReactNode }) {
  return (
    <NetworkProvider>
      <StorageProvider>{children}</StorageProvider>
    </NetworkProvider>
  );
}