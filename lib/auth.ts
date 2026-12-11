// Auth helpers, edge-compatible (Web Crypto only).
// Passwords: PBKDF2-SHA256, env var AUTH_USERS = JSON [{email, salt, hash}]
// (salt+hash are hex). Sessions: HMAC-signed expiry token in an httpOnly cookie.

const SESSION_COOKIE = "cch_session";
const SESSION_DAYS = 7;

function hex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmac(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg)));
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: Uint8Array.from(salt.match(/../g)!.map((h) => parseInt(h, 16))), iterations: 100_000 },
    key,
    256
  );
  return hex(bits);
}

export async function verifyCredentials(
  email: string,
  password: string
): Promise<boolean> {
  const users: { email: string; salt: string; hash: string }[] = JSON.parse(
    process.env.AUTH_USERS ?? "[]"
  );
  const user = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!user) return false;
  const attempt = await hashPassword(password, user.salt);
  // constant-time compare
  if (attempt.length !== user.hash.length) return false;
  let diff = 0;
  for (let i = 0; i < attempt.length; i++)
    diff |= attempt.charCodeAt(i) ^ user.hash.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(secret: string): Promise<string> {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  return `${exp}.${await hmac(secret, String(exp))}`;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string
): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig) return false;
  if (Number(exp) < Date.now()) return false;
  return (await hmac(secret, exp)) === sig;
}

export { SESSION_COOKIE };
