# PR Birja — Telegram Mini App (sinov versiyasi)

Frilanserlar topshiriqlarni ko'radi, chop etilgan maqola havolasini yuboradi, admin tasdiqlaydi va ball yoziladi. Ilova o'zbek va rus tillarida ishlaydi.

## Fayllar

| Fayl | Nima qiladi |
|---|---|
| `index.html`, `app.js`, `style.css` | Mini App ko'rinishi |
| `api/app.js` | Ilova serveri (topshiriqlar, havolalar, admin) |
| `api/bot.js` | Bot: `/start` va `/id` buyruqlari |
| `api/setup.js` | Botni ilovaga bir marta ulash |
| `lib/core.js` | Umumiy funksiyalar (Telegram tekshiruvi, baza) |
| `schema.sql` | Baza tuzilmasi (Supabase uchun) |

## O'rnatish (taxminan 20 daqiqa)

### 1. Supabase: baza
1. supabase.com → **New project** → nomi `pr-birja`, parolni saqlab qo'ying.
2. Chap menyuda **SQL Editor** → `schema.sql` faylining hammasini nusxalab joylang → **Run**.
3. **Project Settings → API Keys**dan ikkita narsani oling:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **Secret key** (`sb_secret_...`) yoki eski **service_role** kaliti. Bu maxfiy, hech kimga bermang.

### 2. BotFather: bot
Telegram'da @BotFather → `/newbot` → nom va username bering → **token** keladi (maxfiy).

### 3. GitHub: kod
1. github.com → **New repository** → nomi `pr-birja`, **Private** → **Create**.
2. **uploading an existing file** havolasini bosing.
3. Zip faylni kompyuterda oching (Extract) va **ichidagi barcha fayl va papkalarni** (`api`, `lib`, `index.html` va boshqalar) sudrab tashlang → **Commit changes**.

### 4. Vercel: ishga tushirish
1. vercel.com → **Add New → Project** → `pr-birja`ni tanlang → **Import**.
2. **Environment Variables** bo'limiga 5 ta qiymat qo'shing:

| Nomi | Qiymati |
|---|---|
| `BOT_TOKEN` | BotFather bergan token |
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_KEY` | Supabase secret / service_role kaliti |
| `SETUP_SECRET` | O'zingiz o'ylab topgan uzun so'z, faqat lotin harf va raqam (masalan `PrBirja2026Maxfiy7`) |
| `ADMIN_ID` | Hozircha `0` deb yozing (6-qadamda o'zgartirasiz) |

3. **Deploy** → manzil chiqadi: `https://pr-birja-xxxx.vercel.app`.

### 5. Botni ilovaga ulash
Brauzerda oching (o'z manzilingiz va so'zingizni qo'ying):
```
https://pr-birja-xxxx.vercel.app/api/setup?secret=SETUP_SECRET
```
`"ok": true` chiqishi kerak.

### 6. O'zingizni admin qilish
1. Botingizga `/id` deb yozing, u ID raqamingizni yuboradi.
2. Vercel → loyiha → **Settings → Environment Variables** → `ADMIN_ID` ni shu raqamga o'zgartiring.
3. **Deployments** → oxirgisi → **⋯ → Redeploy**.

### 7. Sinab ko'rish
Botga `/start` yozing → **Ilovani ochish** → **Admin** bo'limi → birinchi topshiriqni qo'shing.

## Ish jarayoni
1. Admin topshiriq qo'shadi: nomi va talablar ikki tilda, platforma, ball, joylar soni.
2. Frilanser topshiriqni ochadi va maqola havolasini yuboradi. Admin bot orqali xabar oladi.
3. Admin **Tasdiqlash** yoki **Rad etish**ni bosadi (izoh yozish mumkin). Frilanser bot orqali natijani oladi.
4. Tasdiqlansa ball qo'shiladi. Rad etilsa, frilanser havolani tuzatib qayta yuborishi mumkin.
5. Ballarni pulga o'zingiz qo'lda almashtirasiz (sinov bosqichida avtomatik to'lov yo'q).

## 1-yangilanish (dizayn va yangi bo'limlar)
Yangi bo'limlar: pastki menyu, balans kartasi, platforma filtrlari, **Reyting**, **Profil va daraja** (Bronza / Kumush +5% / Oltin +10%), **Referal** (do'st ballaridan 5%), **Mening takliflarim**, **Qoidalar va yordam**.
Admin bo'limi: **Tekshiruv** (havolalar va takliflar), **Topshiriqlar** (tahrirlash, o'chirish), **Frilanserlar** (ballni "to'landi" deb belgilash), **Statistika** (referallar ro'yxati bilan), **E'lon**.

O'rnatish:
1. Supabase → **SQL Editor** → `update-1.sql` ni to'liq joylab **Run** bosing (`schema.sql` ni qayta ishga tushirish shart emas).
2. GitHub → **Add file → Upload files** → barcha fayl va papkalarni (`vercel.json` bilan birga) qayta sudrab tashlang → **Commit changes**.
3. Vercel o'zi yangilanadi (1–2 daqiqa). Ilovani yopib, qayta oching.

Yangi o'rnatishda: avval `schema.sql`, keyin `update-1.sql`, keyin `update-2.sql`.

## 2-yangilanish (Muller Pro, Kutubxona, Do'kon)
Yangi **Do'kon** bo'limi pastki menyuda joylashgan. Ichida uchta qism bor: **Muller Pro** (oylik va yillik reja), **Kutubxona** va **Mahsulotlar**. **Reyting** endi Profil bo'limida turadi.
To'lov hozircha yo'q: foydalanuvchi ariza qoldiradi (telefon raqami bilan), admin u bilan bog'lanadi va **Arizalar** bo'limida "Bajarildi" ni bosadi. Shundan keyin Pro faollashadi (30 yoki 365 kunga) yoki fayl ochiladi.
Admin bo'limida qo'shimcha **Arizalar** va **Mahsulotlar** qismlari bor: mahsulot qo'shish, tahrirlash, yashirish, Pro narxlarini o'zgartirish. **Statistika**ga savdo ko'rsatkichlari qo'shildi.
Pro a'zolar har bir tasdiqlangan ishga qo'shimcha **+5% ball** oladi.

O'rnatish:
1. Supabase → **SQL Editor** → `update-2.sql` → **Run**.
2. GitHub'ga barcha fayllarni qayta yuklang → **Commit changes**. Vercel o'zi yangilanadi.

## Muammolar
- **"Kirishda xato"**: `BOT_TOKEN` noto'g'ri yoki ilova bot orqali emas, oddiy brauzerda ochilgan.
- **"Xatolik yuz berdi"**: `SUPABASE_URL` yoki `SUPABASE_SERVICE_KEY` noto'g'ri, yoki `schema.sql` ishga tushirilmagan. Vercel → **Logs** bo'limida sababi yoziladi.
- **Admin bo'limi ko'rinmaydi**: `ADMIN_ID` to'g'ri yozilganini tekshiring va **Redeploy** qiling.
- Env qiymatlarni o'zgartirgandan keyin har doim **Redeploy** qilish kerak.

## 5-versiya (musiqa, animatsiyalar, ogohlantirishlar)
- `music/muller-music.m4a` — fon musiqasi. Ruxsat bo'lsa darhol, aks holda birinchi teginishda yoqiladi; tepadagi tugma bilan o'chiriladi va tanlov eslab qolinadi.
- Bo'limlar almashganda silliq paydo bo'lish va soya effekti; balans halqasi "nafas oladi"; Pro banneri yaltiraydi.
- Bosh sahifada ogohlantirishlar: rad etilgan ishlar, yangi topshiriqlar, tekshiruvdagilar, Pro tugashi, username yo'qligi, admin uchun kutayotgan ishlar.
- Yangi topshiriq qo'shilganda "Barcha frilanserlarga xabar yuborish" belgisi.
- Shriftlar ingichkalashtirildi (Light/Regular matnlar uchun).
Bazaga o'zgarish yo'q — faqat GitHub'ga yuklash kifoya.

## 6-versiya
- Botga kirganda logo intro (taxminan 2,5 soniya, bosilsa o'tkazib yuboriladi).
- Fon musiqasi almashtirildi: `music/muller-music.m4a`.
