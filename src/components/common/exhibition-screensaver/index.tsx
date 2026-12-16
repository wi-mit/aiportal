"use client";

import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@/icons";
import { trackEvent } from "@/lib/analytics/events";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import styles from "./screensaver.module.css";

const EXHIBITION_VIDEO_SRC = "/videos/compute-instance-workflow-1080p.mp4";
const DISMISS_FADE_MS = 220;

export default function ExhibitionScreensaver() {
  const searchParams = useSearchParams();
  const isExhibition = searchParams.get("exhibition") === "true";
  const t = useTranslations("exhibitionScreensaver");

  const [dismissed, setDismissed] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = isExhibition && !dismissed;

  useEffect(() => {
    if (!active) return;
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      void video.play().catch(() => {
        /* Autoplay fallback ignored; video has muted + playsInline */
      });
    }
    return () => {
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
    };
  }, [active]);

  const dismiss = useCallback(
    (trigger: "cta_button" | "overlay" | "keyboard") => {
      if (dismissing || dismissed) return;
      setDismissing(true);
      trackEvent("exhibition_enter_portal", { trigger });

      const video = videoRef.current;
      if (video) {
        video.pause();
        video.currentTime = 0;
      }

      dismissTimerRef.current = setTimeout(() => {
        setDismissed(true);
      }, DISMISS_FADE_MS);
    },
    [dismissed, dismissing],
  );

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dismiss("overlay");
  };

  const handleButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dismiss("cta_button");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " " || event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dismiss("keyboard");
    }
  };

  if (!active) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("ariaLabel")}
      tabIndex={0}
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
      className={cn(styles.overlay, dismissing && styles.overlayDismissing)}
    >
      <div className={styles.stage}>
        <video
          ref={videoRef}
          src={EXHIBITION_VIDEO_SRC}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={styles.video}
        />

        <div className={styles.ctaAnchor}>
          <div className={styles.rippleWrap}>
            <span className={styles.rippleRing} aria-hidden="true" />
            <span
              className={cn(styles.rippleRing, styles.rippleRingDelayed)}
              aria-hidden="true"
            />
            <Button
              type="button"
              variant="brand"
              size="lg"
              onClick={handleButtonClick}
              className={cn(
                styles.ctaButton,
                "font-inter text-sm font-semibold tracking-normal shadow-theme-lg",
              )}
            >
              <span>{t("getStarted")}</span>
              <ArrowRightIcon className="size-4 rtl:rotate-180" aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
