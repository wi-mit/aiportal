const DEMO_PASSWORD_CHARSET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$";

export const DEMO_SIGN_IN_USERNAME = "admin@demo.com";

/** One-time random demo password for prefill (client-only). */
export function generateDemoPassword(length = 12) {
  let result = "";
  for (let i = 0; i < length; i += 1) {
    const index = Math.floor(Math.random() * DEMO_PASSWORD_CHARSET.length);
    result += DEMO_PASSWORD_CHARSET.charAt(index);
  }
  return result;
}