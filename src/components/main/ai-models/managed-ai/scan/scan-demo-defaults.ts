import { DEMO_CUSTOMER_USER } from "@/constants/demo-customer-user";
import { MANAGED_AI_SEED_REPOSITORY_URL } from "../lib/seed";

/** Prefilled scan form values for demo walkthroughs (editable before submit). */
export const MANAGED_AI_SCAN_DEMO_DEFAULTS = {
  repositoryUrl: MANAGED_AI_SEED_REPOSITORY_URL,
  branch: "main",
  path: "python/agents/",
  token: DEMO_CUSTOMER_USER.email,
} as const;