import {
  anchorWizardAccordionStepHeader,
  findWizardScrollParent,
  lockWizardPageScrollHeight,
  waitForWizardAccordionStepSettled,
} from "@/components/common/wizard-accordion-scroll";
import type { WizardStepId } from "../lib/schema";

export {
  findWizardScrollParent as findScrollParent,
  lockWizardPageScrollHeight,
};

export const waitForWizardStepPanelSettled = (
  stepId: WizardStepId,
  options?: { signal?: AbortSignal },
) => waitForWizardAccordionStepSettled(stepId, options);

export const anchorWizardStepHeader = (
  stepId: WizardStepId,
  options?: { focusHeader?: boolean },
) => anchorWizardAccordionStepHeader(stepId, options);