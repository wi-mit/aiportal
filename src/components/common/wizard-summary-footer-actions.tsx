"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Link } from "@/i18n/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  FloppyDiscIcon,
  PlayIcon,
  XIcon,
} from "@/icons";
import { cn } from "@/utils";
import type { ReactNode } from "react";

export interface WizardDualPrimaryAction {
  label: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "outline" | "primary";
}

export interface WizardSummaryFooterActionsProps {
  /** `desktop` / `page` render the action row; `mobile` skips (collapsible defers to page footer). */
  surface: "desktop" | "mobile" | "page";
  outlineActionClass: string;
  primaryActionClass: string;
  backLabel: string;
  saveDraftLabel: string;
  cancelLabel: string;
  onBack?: () => void;
  backDisabled?: boolean;
  onSaveDraft?: () => void;
  onCancel?: () => void;
  cancelHref?: string;
  showBack?: boolean;
  showPrimary?: boolean;
  primaryDisabled?: boolean;
  onPrimaryClick?: () => void;
  primaryLabel?: ReactNode;
  primaryMode?: "continue" | "launch" | "submit";
  /** Final-step pair (e.g. Register + Save & deploy). */
  dualPrimary?: {
    outline: WizardDualPrimaryAction;
    primary: WizardDualPrimaryAction;
  };
  extraOutlineActions?: ReactNode;
  trailingAside?: ReactNode;
  className?: string;
}

const footerIconButtonClass = "size-10 shrink-0 p-0 shadow-theme-xs [&_svg]:size-4";
const footerPrimaryButtonClass = "h-10 min-h-10 min-w-0 flex-1 gap-2 px-4 shadow-theme-xs";

function SummaryIconAction({
  label,
  className,
  onClick,
  disabled,
  children,
}: {
  label: string;
  className: string;
  onClick?: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            className={cn(className, footerIconButtonClass)}
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
          >
            {children}
          </Button>
        }
      />
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

function SummaryIconLink({
  label,
  href,
  className,
  children,
}: {
  label: string;
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            nativeButton={false}
            className={cn(className, footerIconButtonClass)}
            render={<Link href={href} aria-label={label} />}
          >
            {children}
          </Button>
        }
      />
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

export default function WizardSummaryFooterActions({
  surface,
  outlineActionClass,
  primaryActionClass,
  backLabel,
  saveDraftLabel,
  cancelLabel,
  onBack,
  backDisabled,
  onSaveDraft,
  onCancel,
  cancelHref,
  showBack = false,
  showPrimary = false,
  primaryDisabled,
  onPrimaryClick,
  primaryLabel,
  primaryMode = "continue",
  dualPrimary,
  extraOutlineActions,
  trailingAside,
  className,
}: WizardSummaryFooterActionsProps) {
  if (surface === "mobile") {
    return null;
  }

  const showBackAction = Boolean(showBack && onBack);
  const showSaveAction = Boolean(onSaveDraft);
  const showCancelAction = Boolean(onCancel || cancelHref);
  const hasIconRail = showBackAction || showSaveAction || showCancelAction;
  const hasPrimary = (showPrimary && onPrimaryClick) || dualPrimary;

  if (!hasIconRail && !hasPrimary && !trailingAside && !extraOutlineActions) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-wrap items-center gap-2",
        surface === "page" && "sm:flex-nowrap",
        className,
      )}
    >
      {hasIconRail ? (
        <div className="inline-flex shrink-0 items-center gap-1.5">
          {showBackAction ? (
            <SummaryIconAction
              label={backLabel}
              className={outlineActionClass}
              onClick={onBack}
              disabled={backDisabled}
            >
              <ArrowLeftIcon className="size-4 rtl:rotate-180" aria-hidden />
            </SummaryIconAction>
          ) : null}
          {showSaveAction ? (
            <SummaryIconAction
              label={saveDraftLabel}
              className={outlineActionClass}
              onClick={onSaveDraft}
            >
              <FloppyDiscIcon className="size-4" aria-hidden />
            </SummaryIconAction>
          ) : null}
          {onCancel ? (
            <SummaryIconAction
              label={cancelLabel}
              className={outlineActionClass}
              onClick={onCancel}
            >
              <XIcon className="size-4" aria-hidden />
            </SummaryIconAction>
          ) : cancelHref ? (
            <SummaryIconLink
              label={cancelLabel}
              href={cancelHref}
              className={outlineActionClass}
            >
              <XIcon className="size-4" aria-hidden />
            </SummaryIconLink>
          ) : null}
        </div>
      ) : null}

      {extraOutlineActions}

      {trailingAside ? (
        <div className="flex shrink-0 items-center">{trailingAside}</div>
      ) : null}

      {dualPrimary ? (
        <div className="flex min-w-0 flex-1 basis-full items-center gap-2 sm:basis-auto">
          <Button
            type="button"
            className={cn(
              dualPrimary.outline.variant === "primary"
                ? primaryActionClass
                : outlineActionClass,
              footerPrimaryButtonClass,
            )}
            onClick={dualPrimary.outline.onClick}
            disabled={dualPrimary.outline.disabled}
          >
            <span className="truncate">{dualPrimary.outline.label}</span>
          </Button>
          <Button
            type="button"
            className={cn(primaryActionClass, footerPrimaryButtonClass)}
            onClick={dualPrimary.primary.onClick}
            disabled={dualPrimary.primary.disabled}
          >
            <span className="truncate">{dualPrimary.primary.label}</span>
          </Button>
        </div>
      ) : showPrimary && onPrimaryClick ? (
        <Button
          type="button"
          className={cn(primaryActionClass, footerPrimaryButtonClass)}
          onClick={onPrimaryClick}
          disabled={primaryDisabled}
        >
          {primaryMode === "launch" ? (
            <PlayIcon className="size-4 shrink-0" aria-hidden />
          ) : null}
          <span className="min-w-0 truncate text-start">{primaryLabel}</span>
          {primaryMode === "continue" ? (
            <ArrowRightIcon className="size-4 shrink-0 rtl:rotate-180" aria-hidden />
          ) : null}
        </Button>
      ) : null}
    </div>
  );
}