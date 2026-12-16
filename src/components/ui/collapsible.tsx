"use client";

import { cn } from "@/utils";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";

function Collapsible({ className, ...props }: CollapsiblePrimitive.Root.Props) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      className={className}
      {...props}
    />
  );
}

function CollapsibleTrigger({
  className,
  ...props
}: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={className}
      {...props}
    />
  );
}

const collapsiblePanelAnimationClass = {
  default:
    "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none motion-reduce:duration-0",
  /** Open panel tracks content height instantly (no height tween on inner reflow). */
  "content-stable":
    "h-(--collapsible-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none motion-reduce:duration-0",
  "wizard-main":
    "gpu-wizard-accordion-panel data-ending-style:h-0 data-starting-style:h-0",
  "wizard-nested":
    "gpu-wizard-accordion-nested-panel data-ending-style:h-0 data-starting-style:h-0",
} as const;

export type CollapsiblePanelAnimation = keyof typeof collapsiblePanelAnimationClass;

function CollapsibleContent({
  className,
  panelAnimation = "default",
  ...props
}: CollapsiblePrimitive.Panel.Props & {
  panelAnimation?: CollapsiblePanelAnimation;
}) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={cn(collapsiblePanelAnimationClass[panelAnimation], className)}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
