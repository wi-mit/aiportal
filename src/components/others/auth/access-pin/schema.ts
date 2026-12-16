import { PIN_PATTERN } from "@/lib/access-pin/config";
import { z } from "zod";

/** The message is a translation key under `accessPin.errors`. */
export const accessPinSchema = z.object({
  pin: z.string().regex(PIN_PATTERN, "pinIncomplete"),
});

export type AccessPinFormData = z.infer<typeof accessPinSchema>;
