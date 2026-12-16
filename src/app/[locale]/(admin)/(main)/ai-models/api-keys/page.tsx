import ApiKeysPage from "@/components/main/ai-models/api-keys";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Keys | AI Services",
};

export default function Page() {
  return <ApiKeysPage />;
}
