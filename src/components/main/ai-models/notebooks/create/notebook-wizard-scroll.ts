import {
  findWizardScrollParent,
  prefersReducedMotion,
} from "@/components/common/wizard-accordion-scroll";

export { findWizardScrollParent };

export const NOTEBOOK_WIZARD_FIELD_IDS = {
  technicalName: "notebook-wizard-field-technicalName",
  description: "notebook-wizard-field-description",
  project: "notebook-wizard-field-project",
  region: "notebook-wizard-field-region",
  environment: "notebook-wizard-field-environment",
  compute: "notebook-wizard-field-compute",
  storage: "notebook-wizard-field-storage",
  autoStop: "notebook-wizard-field-auto-stop",
  fileShare: "notebook-wizard-field-file-share",
  sshKeys: "notebook-wizard-field-ssh-keys",
  networking: "notebook-wizard-field-networking",
  access: "notebook-wizard-field-access",
  tags: "notebook-wizard-field-tags",
} as const;

export function anchorNotebookWizardField(
  fieldAnchorId: string,
  options?: { behavior?: ScrollBehavior },
) {
  const anchor = document.getElementById(fieldAnchorId);
  if (!anchor) {
    return;
  }

  const behavior =
    options?.behavior ?? (prefersReducedMotion() ? "auto" : "smooth");
  const scrollParent = findWizardScrollParent(anchor);
  if (!scrollParent) {
    anchor.scrollIntoView({ block: "center", behavior });
  } else {
    const parentTop = scrollParent.getBoundingClientRect().top;
    const anchorRect = anchor.getBoundingClientRect();
    const parentHeight = scrollParent.clientHeight;
    const targetTop =
      scrollParent.scrollTop +
      (anchorRect.top - parentTop) -
      Math.max(0, parentHeight / 2 - anchorRect.height / 2);

    scrollParent.scrollTo({
      top: Math.max(0, targetTop),
      behavior,
    });
  }

  const focusable = anchor.querySelector<HTMLElement>(
    "input:not([type='hidden']):not([disabled]), textarea:not([disabled]), button:not([disabled])",
  );
  focusable?.focus({ preventScroll: true });
}
