import BillingSettingsPage from "@/components/main/billing/settings";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Billing Settings",
};

export default function Page() {
  return <BillingSettingsPage />;
}