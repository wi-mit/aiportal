export type PrincipalKind = "user" | "group" | "role" | "attribute";

export interface AccessPrincipal {
  kind: PrincipalKind;
  id: string;
  label: string;
}