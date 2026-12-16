export type UserRole = "admin" | "readOnly";

export type UserRecord = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  lastAccessedAt: Date | null;
  firstLoginAt: Date | null;
};

export const INITIAL_USERS: UserRecord[] = [
  {
    id: "customer-1",
    name: "customer1",
    email: "customer1@defitech.ae",
    role: "admin",
    lastAccessedAt: new Date("2026-11-09T11:11:26Z"),
    firstLoginAt: new Date("2026-07-27T10:01:16Z"),
  },
  {
    id: "customer-2",
    name: "customer2",
    email: "customer2@defitech.ae",
    role: "admin",
    lastAccessedAt: new Date("2026-11-13T08:24:30Z"),
    firstLoginAt: new Date("2026-09-30T08:43:14Z"),
  },
];

// Fixed timezone so server and client render identical text (no hydration mismatch).
const timestampFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
  timeZone: "Asia/Dubai",
  timeZoneName: "shortOffset",
});

export function formatTimestamp(value: Date | null, fallback: string) {
  return value ? timestampFormatter.format(value) : fallback;
}
