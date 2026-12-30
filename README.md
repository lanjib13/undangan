# Website Undangan Pernikahan Personal

Website undangan pernikahan digital pribadi dengan Next.js App Router, TypeScript, Tailwind CSS, **Prisma ORM** (PostgreSQL), Supabase Auth & Storage, dan Vercel.

## Fitur Utama

- **Halaman Publik (`/`) & Undangan Personal (`/undangan/[slug]`):**
  - Tata letak *mobile-first* dengan *desktop split-screen* 70/30 (panel kiri sticky botani + kolom kanan scrollable).
  - Palet *Elegant Minimalist Botanical* (`#5A6B5B` sage green, `#3E4C39` forest green, `#FAF8F3` ivory, `#8C735B` cokelat lembut).
  - Adaptif dengan foto maupun tanpa foto (monogram botani otomatis bila foto kosong; galeri disembunyikan bila kosong).
  - Countdown menuju waktu akad (clamped non-negatif jika acara telah berlangsung) + tombol **Simpan di Kalender** (Google Calendar).
  - Musik latar opsional yang hanya diputar setelah tamu menekan **Buka Undangan**.
  - Ucapan & doa teks biasa (bebas XSS), dibatasi maksimal **3 ucapan per tamu** secara atomik melalui transaksi Prisma (`SELECT ... FOR UPDATE`) dan **5 permintaan/menit/IP** persisten.
- **Dashboard Admin (`/admin/login`):**
  - Statistik total tamu, total ucapan, 5 tamu terbaru, 5 ucapan terbaru.
  - Manajemen tamu (tambah satu, tambah massal hingga 200 nama/simpan, cari, paginasi 20, salin link, ubah nama tanpa mengubah slug, hapus beserta ucapannya).
  - Moderasi ucapan (sembunyikan, tampilkan kembali, hapus).
  - Pengaturan lengkap undangan & unggah media (foto cover, foto mempelai, musik MP3, galeri maks 30 foto dengan validasi magic bytes & batas 4 MB).

## Langkah Setup Lokal & Produksi

### 1. Siapkan Environment Variables
Salin `.env.example` menjadi `.env.local` dan lengkapi nilainya:
```bash
cp .env.example .env.local
```
- `DATABASE_URL` — Connection string PostgreSQL (jika memakai Supabase, gunakan Transaction Pooler port `6543` dengan `?pgbouncer=true`).
- `DIRECT_URL` — Direct connection string PostgreSQL (port `5432`, dipakai Prisma saat migrasi).
- `NEXT_PUBLIC_SUPABASE_URL` — URL project Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon/publishable key Supabase.
- `SUPABASE_SERVICE_ROLE_KEY` — secret/service role key Supabase untuk operasi Storage di server (**jangan pakai awalan `NEXT_PUBLIC_`**).
- `RATE_LIMIT_SALT` — string acak panjang untuk hashing IP rate limit.
- `NEXT_PUBLIC_SITE_URL` — URL situs Anda (mis. `https://undangan-anda.vercel.app`).

### 2. Push / Migrasi & Seed Database dengan Prisma
```bash
# Validasi & generate Prisma Client
npx prisma validate
npx prisma generate

# Buat tabel di database (pilih salah satu):
npm run db:migrate   # untuk development dengan riwayat migrasi
# atau
npm run db:push      # sinkronisasi cepat tanpa file migrasi

# Isi baris awal wedding_settings (idempotent)
npm run db:seed
```

### 3. Aktifkan RLS & Storage Bucket di Supabase (Jika Menggunakan Supabase)
Buka **SQL Editor** di Supabase, lalu jalankan isi file [`prisma/rls.sql`](prisma/rls.sql) untuk:
- Mengaktifkan Row Level Security (RLS) di seluruh 5 tabel tanpa policy `anon`.
- Menambahkan constraint `singleton_key = true` dan indeks `lower(name)`.
- Membuat bucket Storage `wedding-media` (public read, batas 4 MB).

### 4. Konfigurasi Supabase Auth (Khusus Admin)
1. Buka **Authentication → Providers → Email**, pastikan **Allow new users to sign up** (pendaftaran publik) **DINONAKTIFKAN**.
2. Buka **Authentication → Users → Add user** dan buat 1 akun admin.
3. Jalankan SQL berikut agar akun tersebut memiliki peran `admin` pada `app_metadata`:
   ```sql
   UPDATE auth.users
   SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   WHERE email = 'EMAIL_ADMIN_ANDA';
   ```

### 5. Jalankan & Uji
```bash
npm run typecheck
npm test
npm run lint
npm run build
npm run dev
```

Gunakan `npm run db:studio` untuk melihat & memeriksa isi tabel secara visual melalui Prisma Studio.

### 6. Deploy ke Vercel
1. Hubungkan repositori ke Vercel.
2. Masukkan seluruh variabel dari `.env.local` ke **Settings → Environment Variables**.
3. Pastikan build command menjalankan migrasi/generate (skrip `postinstall` otomatis menjalankan `prisma generate`).
4. Deploy — seluruh halaman `/admin/*` dan `/undangan/*` otomatis memakai header `X-Robots-Tag: noindex, nofollow` dan `Referrer-Policy: no-referrer`.
