import { redirect } from "@/i18n/navigation";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function MyModelsIndexRedirect({ params }: PageProps) {
  const { locale } = await params;
  redirect({ href: "/ai-models/deployments", locale });
}