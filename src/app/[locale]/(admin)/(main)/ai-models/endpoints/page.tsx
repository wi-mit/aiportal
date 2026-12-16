import EndpointsListingPage from "@/components/main/ai-models/endpoints/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Endpoints | AI Services",
};

export default function Page() {
  return <EndpointsListingPage />;
}
