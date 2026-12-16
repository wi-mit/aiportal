import { cn } from "@/utils";
import type { ImgHTMLAttributes } from "react";

const UAE_FLAG_SRC = "/images/flag/uae-flag.png";

export function UaeFlagIcon({
  className,
  alt = "",
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- raster flag asset, same pattern as table flag PNGs
    <img
      src={UAE_FLAG_SRC}
      alt={alt}
      width={20}
      height={20}
      className={cn("size-full object-cover", className)}
      {...props}
    />
  );
}