import ModelCatalogPage from "@/components/main/ai-models/catalog";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explore AI Models | AI Services",
  description:
    "Discover, test and deploy AI models for your applications.",
};

export default function Page() {
  return <ModelCatalogPage />;
}
