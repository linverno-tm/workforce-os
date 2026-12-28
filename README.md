# Workforce OS

Davomat, uniforma va savdo-asosli oylik hisoblash tizimi.

## Texnik stack

- **Frontend/Backend**: Next.js 16 (App Router, TypeScript, Server Actions)
- **Deploy**: Cloudflare Workers (OpenNext Cloudflare adapter)
- **Ma'lumotlar bazasi**: Cloudflare D1 (SQLite)
- **Autentifikatsiya**: Custom JWT (`jose`, HS256) + HttpOnly cookie session;
  parollar Web Crypto PBKDF2-SHA256 (100k iteratsiya — Cloudflare Workers
  runtime'ining PBKDF2 uchun maksimal ruxsat etilgan qiymati) bilan hash
  qilinadi

## Loyihani ishga tushirish

```bash
npm install

# Lokal D1 bazasini migratsiyalash
npm run db:migrate:local

# Lokal JWT kaliti (.dev.vars gitignore'da, commit qilinmaydi)
echo "JWT_SECRET=$(openssl rand -base64 32)" > .dev.vars

# Dev server (Next.js, Node runtime — tez iteratsiya uchun)
npm run dev
```

`next.config.ts` ichida `initOpenNextCloudflareForDev()` chaqirilgani uchun
`npm run dev` paytida ham `getCloudflareContext()` orqali D1 bindingiga
(mahalliy SQLite fayliga) kirish mumkin.

Cloudflare runtime'iga yaqinroq tekshirish uchun:

```bash
npm run cf:build
npm run cf:preview
```

## Testlar

```bash
npm run test    # vitest — pul bilan bog'liq hisoblash funksiyasi va
                 # sana/davr mantig'i uchun unit testlar
npm run lint
npm run build    # next build — TypeScript va production build tekshiruvi
```

## Production deploy (Cloudflare)

1. `wrangler.jsonc` ichidagi `database_id`ni haqiqiy D1 baza ID'siga almashtiring
   (`npx wrangler d1 create workforce-os-db` orqali yarating).
2. Remote migratsiyani qo'llang: `npm run db:migrate:remote`
3. `JWT_SECRET`ni maxfiy (secret) sifatida sozlang:
   `npx wrangler secret put JWT_SECRET`
   (Uni `wrangler.jsonc`dagi `vars` ichiga yozmang: u har deploy'da secret
   ustidan yozilib ketadi.)
4. `npm run cf:deploy`

## Arxitektura va qabul qilingan taxminlar

Loyiha spetsifikatsiyasida ba'zi qoidalar aniq ko'rsatilmagan edi. Quyidagi
taxminlar qabul qilindi — kerak bo'lsa o'zgartirish oson:

- **Ish boshlanish vaqti / "kech qoldi" mezoni**: spec'da davomat jadvalida
  `kech_qoldimi boolean` maydoni bor, lekin qaysi vaqtdan keyin "kech"
  hisoblanishi ko'rsatilmagan edi. Har bir menejer uchun `managers.work_start_time`
  (standart `09:00`, Toshkent vaqti) qo'shildi — check-in shu vaqtdan keyin
  bo'lsa `is_late = true`. Bu qiymatni migratsiyadan keyin to'g'ridan-to'g'ri
  D1'da yoki keyingi iteratsiyada UI orqali o'zgartirish mumkin.
- **Vaqt zonasi**: barcha "bugungi sana" va 10-kunlik davr hisob-kitoblari
  Osiyo/Toshkent (UTC+5, DST yo'q) bo'yicha aniqlanadi — server har doim
  UTC'da ishlagani uchun (`src/lib/period/period.ts`).
- **Autentifikatsiya**: spec matni "Autentifikatsiya:" so'zida uzilib qolgani
  sababli, foydalanuvchi bilan tasdiqlashdan so'ng custom JWT (HttpOnly cookie,
  7 kunlik amal qilish muddati) tanlandi — tashqi auth provayderga bog'liqlik
  yo'q.
- **Pul birligi**: barcha summalar `so'm`da, kasrsiz (butun son sifatida)
  ko'rsatiladi; bazada `REAL` sifatida saqlanadi (bonus stavkasi kasr son
  bo'lishi mumkinligi uchun, masalan `0.05`).

## Oylik hisoblash mantig'i

`src/lib/payroll/calculate.ts` — bu loyihadagi yagona joy bo'lib, u oylik
ish haqini hisoblaydi. Boshqa hech qanday joyda bu mantiq qaytarilmaydi.
Qoida (spec'ga so'zma-so'z mos):

1. `total_sales < monthly_plan` → xodim to'liq `fixed_salary`ni oladi
2. `total_sales >= monthly_plan` → xodim
   `fixed_salary + (total_sales - monthly_plan) * bonus_per_unit` oladi

Unit testlar: `src/lib/payroll/calculate.test.ts`.

## Ma'lumotlar bazasi

Sxema: `migrations/0001_init.sql`. Jadvallar spec'dagi boshlang'ich taklifga
mos, quyidagi qo'shimchalar bilan:

- `managers.work_start_time` — yuqorida tushuntirilgan
- Indekslar (`manager_id`, `employee_id`, sana bo'yicha)
- `sales_periods.status` va `entered_by` uchun `CHECK` cheklovlari
- Har bir jadvalda tegishli `UNIQUE` cheklovlar (masalan, bir xodim uchun bir
  kunda faqat bitta davomat yozuvi, bir davr uchun bitta savdo yozuvi)

## Asosiy oqimlar

- **Menejer**: `/register` → `/login` → `/dashboard/employees` (xodim
  qo'shish, sozlash) → `/dashboard/employees/[id]` (davomat/uniforma
  tasdiqlash, savdo davrini tasdiqlash/rad etish/o'zi kiritish) →
  `/dashboard/payroll` (oyni tanlab, "Oylikni hisoblash" tugmasi)
- **Xodim**: `/checkin/{employee_token}` — check-in tugmasi va joriy
  10-kunlik davr uchun savdo summasini kiritish maydoni
