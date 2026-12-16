import EndpointDetailsPage from "@/components/main/ai-models/endpoints/details";
import type { Metadata } from "next";

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <EndpointDetailsPage endpointId={id} />;
}
