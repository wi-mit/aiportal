import SupportChatPage from "@/components/main/support/chat";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Support Chat | Tech National Hypercloud",
  description:
    "Message GITEX Support and teammates. Raise a ticket from chat when you need help.",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SupportChatPage />
    </Suspense>
  );
}