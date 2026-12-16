import { SupportProvider } from "@/components/main/support/hooks/use-support-store";
import type { ReactNode } from "react";

export default function SupportLayout({ children }: { children: ReactNode }) {
  return <SupportProvider>{children}</SupportProvider>;
}