import { NetworkProvider } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { FileSystemsProvider } from "@/components/main/storage/file-systems/hooks/use-file-system-store";
import type { ReactNode } from "react";

export default function StorageLayout({ children }: { children: ReactNode }) {
  return (
    <NetworkProvider>
      <FileSystemsProvider>{children}</FileSystemsProvider>
    </NetworkProvider>
  );
}