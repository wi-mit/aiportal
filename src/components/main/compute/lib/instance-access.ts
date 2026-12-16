import type { ComputeInstanceFormValues } from "./schema";
import type { ComputeInstanceRecord } from "../mock/types";

export type ComputeSshReachabilityState =
  | "ready"
  | "private_network"
  | "firewall_blocked"
  | "key_required"
  | "not_running"
  | "pending_ip"
  | "not_verified";

const DEFAULT_SSH_USERNAME = "ubuntu";

export function computeHasSshKey(form: ComputeInstanceFormValues): boolean {
  if (form.sshKeyMode === "none") {
    return false;
  }
  if (form.sshKeyMode === "existing" && form.sshKeyId) {
    return true;
  }
  if (form.sshKeyMode === "paste" || form.sshKeyMode === "upload") {
    return Boolean(form.sshPublicKeyPaste?.trim());
  }
  if (form.sshKeyMode === "generate") {
    return true;
  }
  return false;
}

export function deriveComputeSshReachability(
  record: ComputeInstanceRecord,
  hasSshKey: boolean,
): ComputeSshReachabilityState {
  if (record.lifecycleStatus !== "RUNNING") {
    return "not_running";
  }
  if (!hasSshKey) {
    return "key_required";
  }
  const privateIp = record.network.privateIpv4;
  if (!privateIp) {
    return "not_verified";
  }
  if (record.form.assignPublicIpv4) {
    if (record.network.publicIpv4) {
      return "ready";
    }
    return "pending_ip";
  }
  return "private_network";
}

export function buildComputeSshCommand(
  record: ComputeInstanceRecord,
  reachability: ComputeSshReachabilityState,
): string | null {
  if (reachability !== "ready" && reachability !== "private_network") {
    return null;
  }
  const host =
    reachability === "ready" && record.network.publicIpv4
      ? record.network.publicIpv4
      : record.network.privateIpv4;
  if (!host) {
    return null;
  }
  return `ssh -i /path/to/private-key ${DEFAULT_SSH_USERNAME}@${host}`;
}

export async function copySshCommandToClipboard(command: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(command);
    return true;
  } catch {
    return false;
  }
}