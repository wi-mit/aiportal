import { DEMO_CUSTOMER_USER } from "@/constants/demo-customer-user";
import { PersonalInfo } from "./types";

export const defaultPersonalInfo: PersonalInfo = {
  avatarUrl: DEMO_CUSTOMER_USER.avatarUrl,
  fullName: DEMO_CUSTOMER_USER.fullName,
  role: DEMO_CUSTOMER_USER.role,
  location: DEMO_CUSTOMER_USER.location,
  firstName: DEMO_CUSTOMER_USER.firstName,
  lastName: DEMO_CUSTOMER_USER.lastName,
  email: DEMO_CUSTOMER_USER.email,
  phone: DEMO_CUSTOMER_USER.phone,
  bio: DEMO_CUSTOMER_USER.bio,
  socialLinks: {
    facebook: "",
    x: "",
    linkedin: "",
    instagram: "",
  },
};