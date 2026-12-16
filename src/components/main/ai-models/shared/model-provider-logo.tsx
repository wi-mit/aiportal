"use client";

import { AiIcon } from "@/icons";
import { cn } from "@/utils";
import Image from "next/image";
import { useState } from "react";
import { getProvider } from "../mock/providers";

interface ModelProviderLogoProps {
  providerId: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "size-9",
  md: "size-11",
  lg: "size-14",
};

export default function ModelProviderLogo({
  providerId,
  size = "md",
  className,
}: ModelProviderLogoProps) {
  const provider = getProvider(providerId);
  const logo = provider?.logoPath;
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900",
        sizeMap[size],
        className,
      )}
    >
      {logo && !failed ? (
        <Image
          src={logo}
          alt=""
          width={56}
          height={56}
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <AiIcon className="size-5 text-brand-emphasis" aria-hidden />
      )}
    </span>
  );
}
