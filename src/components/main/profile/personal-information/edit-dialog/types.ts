import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { PersonalInfoFormData } from "./schema";

export type { PersonalInfoFormData };

export interface PersonalDetailsFieldsProps {
  register: UseFormRegister<PersonalInfoFormData>;
  errors: FieldErrors<PersonalInfoFormData>;
}
