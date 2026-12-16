import ProjectsListingPage from "@/components/main/ai-models/projects/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compartments | AI Services",
};

export default function Page() {
  return <ProjectsListingPage />;
}