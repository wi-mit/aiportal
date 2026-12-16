import { cn } from "@/utils";

interface ProvisioningLoaderRingProps {
  className?: string;
  /** Ring stroke color utility (default: white on dark step badge). */
  tone?: "onBrand" | "onLight";
}

export default function ProvisioningLoaderRing({
  className,
  tone = "onBrand",
}: ProvisioningLoaderRingProps) {
  return (
    <span
      role="presentation"
      aria-hidden
      className={cn(
        "block shrink-0 rounded-full border-2 border-t-transparent app-loader-spin",
        tone === "onBrand" &&
          "border-white/90 border-t-transparent dark:border-white/90",
        tone === "onLight" &&
          "border-brand-500/35 border-t-brand-500 dark:border-brand-300/35 dark:border-t-brand-300",
        className,
      )}
    />
  );
}