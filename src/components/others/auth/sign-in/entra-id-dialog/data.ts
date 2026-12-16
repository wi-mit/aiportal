import { DEMO_CUSTOMER_USER } from "@/constants/demo-customer-user";
import type { DummyEntraAccount } from "./types";

export const DUMMY_ENTRA_ACCOUNT: DummyEntraAccount = {
  name: DEMO_CUSTOMER_USER.fullName,
  email: DEMO_CUSTOMER_USER.email,
  tenant: DEMO_CUSTOMER_USER.company,
};
