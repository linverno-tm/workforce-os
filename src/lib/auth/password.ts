/**
 * Parol hash: Web Crypto PBKDF2-SHA256 (bcrypt/argon2 Cloudflare Workers
 * runtime'ida native modul sifatida mavjud emas, shuning uchun standart
 * Web Crypto API ishlatiladi — Node va Workers'da bir xil ishlaydi).
 *
 * Iteratsiya soni Cloudflare Workers'ning PBKDF2 implementatsiyasi
 * qo'llab-quvvatlaydigan maksimal qiymatga (100_000) cheklangan — undan
 * yuqorisi "iteration counts above 100000 are not supported" xatosi bilan
 * ishlamay qoladi (Node'da esa muammosiz ishlaydi, shuning uchun bu faqat
 * production runtime'da namoyon bo'ladi).
 *
 * Saqlanadigan format: "pbkdf2-sha256$<iterations>$<saltBase64url>$<hashBase64url>"
 */

const ALGORITHM = "pbkdf2-sha256";
const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const KEY_LENGTH_BITS = 256;

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hashBytes = await deriveBits(password, salt, ITERATIONS);
  return [
    ALGORITHM,
    ITERATIONS.toString(),
    base64UrlEncode(salt),
    base64UrlEncode(hashBytes),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== ALGORITHM) {
    return false;
  }
  const iterations = Number.parseInt(parts[1], 10);
  const salt = base64UrlDecode(parts[2]);
  const expected = base64UrlDecode(parts[3]);

  if (!Number.isFinite(iterations) || iterations <= 0) {
    return false;
  }

  const actual = await deriveBits(password, salt, iterations);
  return constantTimeEqual(actual, expected);
}

async function deriveBits(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<Uint8Array> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    KEY_LENGTH_BITS
  );
  return new Uint8Array(derived);
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const withPadding = padded + "=".repeat((4 - (padded.length % 4)) % 4);
  const binary = atob(withPadding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
