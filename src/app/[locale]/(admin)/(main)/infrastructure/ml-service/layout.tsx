import { MlJobsProvider } from "@/components/main/infrastructure/ml-service/hooks/use-ml-jobs-store";
import type { ReactNode } from "react";

export default function MlServiceLayout({ children }: { children: ReactNode }) {
  return <MlJobsProvider>{children}</MlJobsProvider>;
}