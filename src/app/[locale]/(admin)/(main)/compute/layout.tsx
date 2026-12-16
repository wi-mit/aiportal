import { ComputeInstancesProvider } from "@/components/main/compute/hooks/use-compute-store";
import { NetworkProvider } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { FileSystemsProvider } from "@/components/main/storage/file-systems/hooks/use-file-system-store";
import type { ReactNode } from "react";

export default function ComputeLayout({ children }: { children: ReactNode }) {
  return (
    <NetworkProvider>
      <FileSystemsProvider>
        <ComputeInstancesProvider>{children}</ComputeInstancesProvider>
      </FileSystemsProvider>
    </NetworkProvider>
  );
}