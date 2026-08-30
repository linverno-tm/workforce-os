/**
 * Xodim uchun kriptografik random, taxmin qilib bo'lmaydigan token.
 * Kamida 32 bayt entropiya (spec talabi) — biz 32 baytni URL-safe base64url
 * ko'rinishida generatsiya qilamiz (~43 belgi).
 */
export function generateEmployeeToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
