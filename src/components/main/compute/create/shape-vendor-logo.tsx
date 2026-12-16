"use client";

import {
  SHAPE_BROWSE_VENDORS,
  type ShapeBrowseVendorId,
} from "@/components/main/compute/catalog/shape-vendors";
import { cn } from "@/utils";
import Image from "next/image";

/** Public asset: `public/images/compute/vendors/nvidia.png` */
export const NVIDIA_VENDOR_LOGO_SRC = "/images/compute/vendors/nvidia.png" as const;

const LOGO_FRAME_CLASS: Record<ShapeBrowseVendorId, string> = {
  amd: "bg-white dark:bg-white",
  nvidia: "bg-transparent",
};

const LOGO_IMAGE_CLASS: Record<ShapeBrowseVendorId, string> = {
  amd: "max-h-7 w-auto object-contain",
  nvidia: "max-h-14 w-auto max-w-full object-contain",
};

const LOGO_IMAGE_COMPACT: Record<ShapeBrowseVendorId, string> = {
  amd: "max-h-5 w-auto object-contain",
  nvidia: "max-h-8 w-auto max-w-full object-contain",
};

interface ShapeVendorLogoProps {
  vendorId: ShapeBrowseVendorId;
  size?: "filterCompact" | "filter" | "summary";
  className?: string;
  imageClassName?: string;
}

export default function ShapeVendorLogo({
  vendorId,
  size = "filter",
  className,
  imageClassName,
}: ShapeVendorLogoProps) {
  const vendor = SHAPE_BROWSE_VENDORS.find((v) => v.id === vendorId);
  if (!vendor) {
    return null;
  }

  const logoSrc = vendorId === "nvidia" ? NVIDIA_VENDOR_LOGO_SRC : vendor.logoSrc;
  const frameHeight =
    size === "summary" ? "h-20" : size === "filterCompact" ? "h-9" : "h-16";
  const imageClass =
    size === "filterCompact" ? LOGO_IMAGE_COMPACT[vendorId] : LOGO_IMAGE_CLASS[vendorId];

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-md px-1",
        size === "filterCompact" ? "w-auto shrink-0" : "w-full px-2",
        LOGO_FRAME_CLASS[vendorId],
        frameHeight,
        className,
      )}
    >
      <Image
        src={logoSrc}
        alt=""
        width={240}
        height={96}
        unoptimized
        className={cn(imageClass, imageClassName)}
      />
    </div>
  );
}