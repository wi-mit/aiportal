/** Demo-only ephemeral key material for the generate-SSH flow. */
const DEMO_PUBLIC = `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIG8pRx2mK4nLt9VqW3yZaBcDeFgH1jK5lN7pQ0rS4uV6w tnhc-portal@compute`;

const DEMO_PRIVATE = `-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACBDZW1vQ29tcHV0ZVdpemFyZERlbW9Pbmx5AAAAAAAAAABCZW1vQ29tcHV0
ZVdpemFyZERlbW9Pbmx5AAAAIATnhcLWRlbW8ta2V5LXBhaXI=
-----END OPENSSH PRIVATE KEY-----`;

export function buildDemoSshKeyPair() {
  return { publicKey: DEMO_PUBLIC, privateKey: DEMO_PRIVATE };
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}