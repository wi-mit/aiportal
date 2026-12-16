/** Conservative technical workspace name rules for the platform integration. */
const TECHNICAL_NAME_PATTERN = /^[a-z0-9]([a-z0-9-]{0,62}[a-z0-9])?$/;

export type TechnicalNameIssue =
  | "required"
  | "format"
  | "length"
  | "taken";

export function validateTechnicalWorkspaceName(
  raw: string,
  options?: { taken?: boolean },
): TechnicalNameIssue | null {
  const value = raw.trim().toLowerCase();
  if (!value) {
    return "required";
  }
  if (value.length < 2 || value.length > 64) {
    return "length";
  }
  if (!TECHNICAL_NAME_PATTERN.test(value)) {
    return "format";
  }
  if (options?.taken) {
    return "taken";
  }
  return null;
}