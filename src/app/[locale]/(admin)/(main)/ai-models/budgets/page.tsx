import BudgetsPage from "@/components/main/ai-models/budgets";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Budgets & Limits | AI Services",
};

export default function Page() {
  return <BudgetsPage />;
}
