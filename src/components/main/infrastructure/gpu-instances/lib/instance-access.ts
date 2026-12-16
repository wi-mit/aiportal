import type { SecurityGroupOption } from "../mock/types";
import type { GpuInstanceRecord } from "../mock/types";
import type { GpuInstanceFormSchema } from "./schema";
import {
  getConnectionMethod,
  resolvePublicIpMode,
} from "./network-configuration";

export type SshReachabilityState =
  | "ready"
  | "private_network"
  | "firewall_blocked"
  | "key_required"
  | "not_running"
  | "pending_ip"
  | "not_verified";

export function resolvePublicIpDisplay(record: GpuInstanceRecord): string {
  const mode = resolvePublicIpMode(record.form);
  if (mode === "NONE") {
    return "not_configured";
  }
  if (record.publicIp) {
    return record.publicIp;
  }
  if (record.status === "provisioning" || record.status === "starting") {
    return "pending";
  }
  return "not_configured";
}

export function resolvePrivateIpDisplay(record: GpuInstanceRecord): string {
  if (record.privateIp) {
    return record.privateIp;
  }
  if (record.status === "provisioning") {
    return "pending";
  }
  return "pending";
}

export function deriveSshReachability(
  record: GpuInstanceRecord,
  securityGroups: SecurityGroupOption[],
  hasSshKey: boolean,
): SshReachabilityState {
  if (record.status !== "running") {
    return "not_running";
  }
  if (!hasSshKey) {
    return "key_required";
  }
  const method = getConnectionMethod(record.form, securityGroups);
  if (method === "SSH_NOT_PERMITTED") {
    return "firewall_blocked";
  }
  if (method === "NEEDS_CONFIGURATION") {
    return "not_verified";
  }
  const pub = resolvePublicIpDisplay(record);
  if (method === "PUBLIC_SSH" && pub === "pending") {
    return "pending_ip";
  }
  if (method === "PRIVATE_SSH") {
    return "private_network";
  }
  return "ready";
}

export function buildSshCommand(
  form: GpuInstanceFormSchema,
  record: GpuInstanceRecord,
  reachability: SshReachabilityState,
): string | null {
  if (reachability !== "ready" && reachability !== "private_network") {
    return null;
  }
  const host =
    reachability === "ready" && record.publicIp
      ? record.publicIp
      : record.privateIp;
  if (!host) {
    return null;
  }
  const user = form.sshUsername || "ubuntu";
  return `ssh -i /path/to/private-key ${user}@${host}`;
}

export async function copySshCommandToClipboard(command: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(command);
    return true;
  } catch {
    return false;
  }
}