// D1 va boshqa Cloudflare binding'lari uchun global tip kengaytmasi.
// wrangler.jsonc'dagi bindings bilan mos bo'lishi kerak.
declare global {
  interface CloudflareEnv {
    DB: D1Database;
    JWT_SECRET: string;
  }
}

export {};
