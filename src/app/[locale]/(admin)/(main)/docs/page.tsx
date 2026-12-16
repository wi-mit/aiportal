import DocsPage from "@/components/main/support/docs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentation | Tech National Hypercloud",
  description:
    "GITEX project documentation for GPU, notebooks, Intra ID, billing, and storage.",
};

export default function Page() {
  return <DocsPage />;
}
