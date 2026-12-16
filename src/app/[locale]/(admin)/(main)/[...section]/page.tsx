import OpsSectionScreen from "@/components/operations/section-screen";
import { operationsPathKeys } from "@/layout/app-layout/sidebar/data";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

type OpsSectionPageProps = {
  params: Promise<{ section: string[] }>;
};

async function titleForSection(section: string[]) {
  const key = operationsPathKeys[`/${section.join("/")}`];
  if (!key) {
    return null;
  }

  const t = await getTranslations("sidebar");
  return t(`items.${key}`);
}

export async function generateMetadata({
  params,
}: OpsSectionPageProps): Promise<Metadata> {
  const { section } = await params;
  const title = await titleForSection(section);

  return {
    title: title ?? "Operations",
  };
}

export default async function OpsSectionPage({ params }: OpsSectionPageProps) {
  const { section } = await params;
  const title = await titleForSection(section);

  if (!title) {
    notFound();
  }

  return <OpsSectionScreen title={title} />;
}
