import { BRAND_LOGO_HEIGHT, BRAND_LOGO_WIDTH } from "@/constants/brand";
import { cn } from "@/utils";
import BrandLogoImage from "./brand-logo-image";

type AiportalHorizontalLockupProps = {
  className?: string;
  priority?: boolean;
  tone?: "onBrand" | "onLight";
  alt?: string;
};

/**
 * Official horizontal DeFiTech lockup (mark + “Tech” in one asset).
 * Navy and light surfaces both use `du-tech-horizontal-white.source.png`;
 * `onLight` applies invert where needed via BrandLogoImage.
 */
export default function AiportalHorizontalLockup({
  className,
  priority = false,
  tone = "onBrand",
  alt = "",
}: AiportalHorizontalLockupProps) {
  return (
    <BrandLogoImage
      width={BRAND_LOGO_WIDTH}
      height={BRAND_LOGO_HEIGHT}
      className={cn("brand-aiportal-logo shrink-0 object-contain object-start", className)}
      priority={priority}
      tone={tone}
      alt={alt}
    />
  );
}