"use client";

import { cn } from "@/utils";
import type { ChatMessage } from "../types";

interface ChatBubbleProps {
  message: ChatMessage;
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
      <p
        className={cn(
          "max-w-[85%] break-words rounded-md px-3 py-2 text-sm leading-6",
          isUser
            ? "bg-brand-500 text-white"
            : "bg-gray-100 text-gray-800 dark:bg-white/10 dark:text-white/90",
        )}
      >
        {message.text}
      </p>
    </div>
  );
}