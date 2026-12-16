import BillingRatesPage from "@/components/main/billing/rates";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rate Card | Billing",
  description: "Standard unit prices for cloud usage meters in your organization.",
};

export default function Page() {
  return <BillingRatesPage />;
}