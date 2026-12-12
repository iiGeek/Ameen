const KEY = "ameen.key";

/** A random 256-bit key that stands for this device. Only its hash ever reaches the server. */
export function deviceToken(): string {
  try {
    const existing = localStorage.getItem(KEY);
    if (existing && /^[0-9a-f]{64}$/.test(existing)) return existing;
  } catch {
    /* storage blocked: fall through to a session key */
  }
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  try {
    localStorage.setItem(KEY, token);
  } catch {
    /* ignore */
  }
  return token;
}
