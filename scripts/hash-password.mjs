// Generate AUTH_USERS env value: node scripts/hash-password.mjs email password [email2 password2]
// Run with: node --experimental-webcrypto (or Node 19+, crypto.subtle is global)
import { webcrypto as crypto } from "crypto";

function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: Uint8Array.from(salt.match(/../g).map((h) => parseInt(h, 16))),
      iterations: 100_000,
    },
    key,
    256
  );
  return hex(bits);
}

const args = process.argv.slice(2);
if (args.length < 2 || args.length % 2 !== 0) {
  console.error("Usage: node scripts/hash-password.mjs email password [email2 password2]");
  process.exit(1);
}

const users = [];
for (let i = 0; i < args.length; i += 2) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPassword(args[i + 1], salt);
  users.push({ email: args[i].toLowerCase(), salt, hash });
}

console.log(JSON.stringify(JSON.stringify(users)));
