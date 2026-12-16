import { cn } from "@/utils";
import Image from "next/image";
import { getAiCloudServiceIconPath } from "./paths";
import type { AiCloudServiceId } from "./types";

/** Figma asset frame for the white glyph (navy tile is applied by the parent). */
const FIGMA_GLYPH_SIZE = 44;

interface AiCloudServiceIconProps {
  id: AiCloudServiceId;
  alt?: string;
  className?: string;
  size?: number;
}

export default function AiCloudServiceIcon({
  id,
  alt = "",
  className,
  size = FIGMA_GLYPH_SIZE,
}: AiCloudServiceIconProps) {
  return (
    <Image
      src={getAiCloudServiceIconPath(id)}
      alt={alt}
      width={size}
      height={size}
      className={cn(
        "size-full shrink-0 object-contain object-center mix-blend-screen",
        className,
      )}
    />
  );
}