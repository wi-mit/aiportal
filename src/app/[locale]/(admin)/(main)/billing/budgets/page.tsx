import BillingBudgetsPage from "@/components/main/billing/budgets";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Budgets & Alerts | Billing",
};

export default function Page() {
  return <BillingBudgetsPage />;
}