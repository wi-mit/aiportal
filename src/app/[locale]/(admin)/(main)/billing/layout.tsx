import { BillingProvider } from "@/components/main/billing/hooks/use-billing-store";
import type { ReactNode } from "react";

export default function BillingLayout({ children }: { children: ReactNode }) {
  return <BillingProvider>{children}</BillingProvider>;
}