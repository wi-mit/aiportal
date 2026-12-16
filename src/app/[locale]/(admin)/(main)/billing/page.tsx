import BillingOverviewPage from "@/components/main/billing/overview";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Billing Overview | AiPortal",
  description: "Monitor cloud spending, usage, and billing status.",
};

export default function Page() {
  return <BillingOverviewPage />;
}