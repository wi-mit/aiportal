import { BRAND_LOGO_ALT, BRAND_LOGO_PATH } from "@/constants/brand";
import { cn } from "@/utils";
import Image from "next/image";

type BrandLogoTone = "onBrand" | "onLight";

interface BrandLogoImageProps {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  tone?: BrandLogoTone;
  alt?: string;
}

export default function BrandLogoImage({
  className,
  width = 200,
  height = 40,
  priority = false,
  tone = "onBrand",
  alt = BRAND_LOGO_ALT,
}: BrandLogoImageProps) {
  return (
    <Image
      src={BRAND_LOGO_PATH}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={cn(
        "w-auto shrink-0 object-contain object-start",
        className,
      )}
    />
  );
}