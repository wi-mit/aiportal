import { GpuInstancesProvider } from "@/components/main/infrastructure/gpu-instances/hooks/use-gpu-instances-store";
import type { ReactNode } from "react";

export default function GpuInstancesLayout({ children }: { children: ReactNode }) {
  return <GpuInstancesProvider>{children}</GpuInstancesProvider>;
}
