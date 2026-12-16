import AccessPinGate from "@/components/others/auth/access-pin";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";

interface AccessPinPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: AccessPinPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "accessPin" });
  return { title: t("pageTitle"), robots: { index: false, follow: false } };
}

export default async function AccessPinPage({ params }: AccessPinPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={{ accessPin: messages.accessPin }}
    >
      <AccessPinGate />
    </NextIntlClientProvider>
  );
}
