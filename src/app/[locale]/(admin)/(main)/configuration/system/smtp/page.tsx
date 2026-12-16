import SmtpScreen from "@/components/operations/system/smtp-screen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SMTP | Operations Console",
};

export default function SmtpPage() {
  return <SmtpScreen />;
}
