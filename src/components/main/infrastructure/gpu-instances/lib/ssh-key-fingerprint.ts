/** Deterministic OpenSSH-style SHA256 fingerprint for catalog / portal mocks. */
export function mockOpenSshSha256Fingerprint(seed: string): string {
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    state ^= seed.charCodeAt(i);
    state = Math.imul(state, 16777619);
  }
  let body = "";
  for (let i = 0; i < 43; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    body += alphabet[state % alphabet.length];
  }
  return `SHA256:${body}`;
}