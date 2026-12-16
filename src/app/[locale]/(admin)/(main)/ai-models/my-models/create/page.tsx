import RegisterModelWizard from "@/components/main/ai-models/customer-models/register-model-wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register Model | AI Services",
};

export default function Page() {
  return <RegisterModelWizard />;
}