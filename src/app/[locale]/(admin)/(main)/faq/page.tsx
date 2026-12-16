import FaqPage from "@/components/main/support/faq";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ | Tech National Hypercloud",
  description:
    "Answers for GPU instances, notebooks, Intra ID, billing, and storage on GITEX.",
};

export default function Page() {
  return <FaqPage />;
}
