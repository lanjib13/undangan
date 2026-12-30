# SRS — Website Undangan Pernikahan Personal

Versi 1.2 · 30 Desember 2026 · Draf untuk ditinjau · Acuan: PRD versi 1.3

## 1. Pendahuluan

Dokumen ini menetapkan kebutuhan perangkat lunak yang harus dipenuhi dan dapat diuji. Ruang lingkup dan prioritas mengikuti PRD.

| Istilah | Arti |
| --- | --- |
| Admin | Pemilik acara, satu-satunya akun terautentikasi |
| Tamu | Penerima undangan, tanpa akun |
| Slug | Bagian unik pada URL undangan |
| RLS | Row Level Security pada PostgreSQL |

## 2. Gambaran Sistem

| Lapisan | Teknologi | Tanggung jawab |
| --- | --- | --- |
| Antarmuka | Next.js App Router, TypeScript, Tailwind CSS | Halaman publik dan admin |
| Server | Next.js Route Handlers | Validasi, otorisasi, akses data |
| Data | PostgreSQL + Prisma ORM (Supabase PostgreSQL kompatibel) | Penyimpanan, skema, migrasi, transaksi atomik |
| Autentikasi | Supabase Auth | Sesi admin |
| Berkas | Supabase Storage | Foto dan musik |
| Hosting | Vercel | Deployment dan HTTPS |

Browser tamu tidak mengakses tabel secara langsung. Semua akses data publik melewati server.

**Lingkungan klien:** dua versi terbaru Chrome, Safari, Edge, dan Firefox, termasuk browser di dalam aplikasi WhatsApp. Lebar layar minimum 360 px.

## 3. Kebutuhan Fungsional

### 3.1 Autentikasi (FR-01)

- **SRS-AUTH-01:** Sistem menerima login dengan email dan password melalui Supabase Auth.
- **SRS-AUTH-02:** Pendaftaran publik wajib dinonaktifkan di Supabase. Akun admin dibuat manual dan ditandai dengan peran admin pada app\_metadata.
- **SRS-AUTH-03:** Setiap halaman /admin (kecuali login) dan setiap API admin memverifikasi sesi serta peran admin di server.
- **SRS-AUTH-04:** Login gagal menampilkan pesan umum tanpa menyebut email atau password yang salah.
- **SRS-AUTH-05:** Logout mengakhiri sesi dan mengarahkan ke halaman login.

### 3.2 Manajemen Tamu (FR-02, FR-03)

- **SRS-GUEST-01:** Nama wajib 2–150 karakter setelah spasi di awal dan akhir dihapus. Nomor WhatsApp opsional (9–15 digit angka setelah normalisasi awalan `0` menjadi `62`) dan hanya tampil di dashboard admin (tidak pernah dikembalikan oleh API publik).
- **SRS-GUEST-02:** Tambah massal menerima satu tamu per baris (`Nama` atau `Nama, NomorWA` dengan pemisah `,`, `;`, `|`, atau tab), maksimal 200 baris, mengabaikan baris kosong, dan disimpan dalam satu transaksi. Jika ada baris tidak valid, tidak ada data yang disimpan dan nomor barisnya ditampilkan.
- **SRS-GUEST-03:** Sistem memperingatkan nama yang sama, tetapi tetap mengizinkan penyimpanan.
- **SRS-GUEST-04:** Slug berformat nama-kode, contoh ahmad-k7m2p9xq. Kode terdiri dari 8 karakter acak yang aman secara kriptografis. Bagian nama hanya huruf kecil, angka, dan tanda hubung, maksimal 60 karakter, dengan nilai cadangan “tamu”.
- **SRS-GUEST-05:** Jika slug bentrok, sistem membuat kode baru.
- **SRS-GUEST-06:** Perubahan nama tidak mengubah slug.
- **SRS-GUEST-07:** Daftar tamu memiliki pencarian nama (tidak peka huruf besar), paginasi 20 per halaman, dan tombol salin link.
- **SRS-GUEST-08:** Penghapusan meminta konfirmasi dan turut menghapus ucapan tamu.

### 3.3 Halaman Undangan (FR-04, FR-09, FR-10)

- **SRS-INV-01:** /undangan/\[slug\] mengambil nama dari database berdasarkan slug. Parameter URL lain tidak boleh memengaruhi nama.
- **SRS-INV-02:** Slug tidak dikenal menghasilkan status HTTP 404 dan halaman “Undangan tidak ditemukan”.
- **SRS-INV-03:** Halaman memuat cover, kutipan pembuka opsional, mempelai dan orang tua, tanggal, countdown + tombol **Simpan di Kalender** (Google Calendar URL dari data acara), akad, resepsi, peta, galeri, ucapan, dan penutup.
- **SRS-INV-04:** Countdown menghitung menuju waktu akad sesuai zona waktu acara. Setelah waktunya lewat, ditampilkan pesan bahwa acara telah berlangsung, tanpa angka negatif.
- **SRS-INV-05:** Tombol peta membuka Google Maps di tab baru.
- **SRS-INV-06:** Musik hanya diputar setelah tamu menekan “Buka Undangan” dan dapat dijeda kapan saja.
- **SRS-INV-07:** Bagian dengan data kosong disembunyikan.
- **SRS-INV-08:** Rute / menampilkan halaman sampul umum tanpa nama tamu dan tanpa ucapan.

### 3.4 Ucapan (FR-05, FR-06)

- **SRS-WISH-01:** Klien hanya mengirim slug dan pesan. Server menentukan guest\_id dan nama pengirim.
- **SRS-WISH-02:** Pesan wajib 3–500 karakter setelah dipangkas, ditampilkan sebagai teks biasa (HTML tidak dirender).
- **SRS-WISH-03:** Maksimal 3 ucapan per tamu, termasuk yang disembunyikan. Pemeriksaan dilakukan secara atomik melalui transaksi Prisma (`prisma.$transaction` dengan penguncian baris tamu `SELECT ... FOR UPDATE`) agar tidak terlewati oleh kiriman bersamaan.
- **SRS-WISH-04:** Selain batas per tamu, permintaan kirim dibatasi 5 kali per menit per alamat IP. Penghitung disimpan secara persisten di tabel `rate_limits` melalui upsert atomik Prisma (`ON CONFLICT ... DO UPDATE`) dan membersihkan entri berusia lebih dari 24 jam, bukan di memori server.
- **SRS-WISH-05:** Tombol kirim nonaktif selama proses. Jika gagal, teks yang sudah diketik tidak hilang.
- **SRS-WISH-06:** Ucapan tampil 20 per muatan, terbaru atau terlama sesuai pengaturan.
- **SRS-WISH-07:** Admin dapat menyembunyikan, menampilkan kembali, dan menghapus ucapan.

### 3.5 Dashboard, Pengaturan, dan Galeri (FR-07, FR-08, FR-09)

- **SRS-DASH-01:** Dashboard menampilkan total tamu, total ucapan, 5 tamu terbaru, dan 5 ucapan terbaru.
- **SRS-SET-01:** Admin dapat mengubah seluruh kolom pada tabel wedding\_settings.
- **SRS-SET-02:** URL peta harus HTTPS dengan domain Google Maps (`maps.app.goo.gl`, `goo.gl` dengan path `/maps`, `maps.google.com`, atau `google.com` / `www.google.com` / `google.co.id` / `www.google.co.id` dengan path `/maps`).
- **SRS-MEDIA-01:** Gambar berformat JPEG, PNG, atau WebP, maksimal 4 MB, diverifikasi di server berdasarkan isi berkas.
- **SRS-MEDIA-02:** Musik berformat MP3, maksimal 4 MB.
- **SRS-MEDIA-03:** Galeri maksimal 30 foto, dapat diurutkan. Menghapus foto juga menghapus berkasnya di Storage.

## 4. Antarmuka

### 4.1 Halaman

| Rute | Akses | Isi |
| --- | --- | --- |
| / | Publik | Sampul umum |
| /undangan/\[slug\] | Pemegang link | Undangan personal |
| /admin/login | Publik | Form login |
| /admin/dashboard | Admin | Statistik |
| /admin/guests, /create, /\[id\]/edit | Admin | Manajemen tamu |
| /admin/wishes | Admin | Moderasi ucapan |
| /admin/settings | Admin | Pengaturan dan galeri |

### 4.2 API

| Method | Endpoint | Fungsi | Akses |
| --- | --- | --- | --- |
| POST | /api/auth/login | Login | Publik |
| POST | /api/auth/logout | Logout | Admin |
| GET | /api/dashboard | Statistik dashboard (total, 5 terbaru) | Admin |
| GET, POST | /api/guests | Daftar (query `search`, `page`, `limit`), tambah satu atau massal | Admin |
| GET, PATCH, DELETE | /api/guests/:id | Detail, ubah, hapus | Admin |
| GET | /api/invitation/:slug | Data tamu, pengaturan, galeri | Publik |
| GET | /api/invitation/:slug/wishes | Ucapan yang tampil (query `page`, `limit`) | Publik |
| POST | /api/wishes | Kirim ucapan | Publik |
| GET | /api/wishes | Semua ucapan (query `page`, `limit`, `visibility`) | Admin |
| PATCH, DELETE | /api/wishes/:id | Sembunyikan, hapus | Admin |
| GET, PATCH | /api/settings | Baca, ubah pengaturan | Admin |
| POST, DELETE | /api/settings/media | Unggah atau hapus media pengaturan (`cover_image`, `groom_photo`, `bride_photo`, `music_url`) | Admin |
| GET, POST | /api/gallery | Daftar, unggah | Admin |
| PATCH, DELETE | /api/gallery/:id | Ubah urutan atau keterangan, hapus | Admin |

Format galat: { “error”: { “code”: “...”, “message”: “...” } }.

| Status | Kondisi |
| --- | --- |
| 400 | Input tidak valid |
| 401 / 403 | Belum login / bukan admin |
| 404 | Data atau slug tidak ditemukan |
| 409 | Batas ucapan atau galeri tercapai |
| 429 | Terlalu banyak permintaan |
| 500 | Kesalahan server tanpa rincian internal |

Respons publik tidak boleh memuat daftar tamu, ID tamu, atau slug tamu lain.

## 5. Kebutuhan Data

Semua tabel memakai id UUID sebagai primary key dan created\_at TIMESTAMPTZ DEFAULT now().

| Tabel | Kolom dan batasan |
| --- | --- |
| guests | name VARCHAR(150) NOT NULL; whatsapp VARCHAR(30) NULL; slug VARCHAR(200) UNIQUE NOT NULL; updated\_at |
| wishes | guest\_id UUID NOT NULL, FK guests.id ON DELETE CASCADE; message VARCHAR(500) NOT NULL; is\_visible BOOLEAN NOT NULL DEFAULT true |
| wedding\_settings | Satu baris saja (ditegakkan oleh `singleton_key BOOLEAN NOT NULL DEFAULT true UNIQUE CHECK (singleton_key = true)`). groom\_name, bride\_name, groom\_parents, bride\_parents, groom\_description, bride\_description, groom\_photo, bride\_photo, quote\_text, quote\_source, invitation\_text, closing\_text, akad\_at, reception\_at, timezone, akad\_venue, akad\_address, akad\_maps\_url, reception\_venue, reception\_address, reception\_maps\_url, cover\_image, music\_url, gift\_enabled, gift\_title, gift\_description, gift\_bank\_accounts (JSON), gift\_qr\_image, gift\_qr\_label, gift\_address, wish\_order, updated\_at |
| gallery | image\_url TEXT NOT NULL; caption VARCHAR(255); sort\_order INTEGER NOT NULL DEFAULT 0 |
| rate\_limits | key\_hash TEXT; window\_start TIMESTAMPTZ; hit\_count INTEGER. Unik per key\_hash dan window\_start |

Relasi: satu tamu memiliki nol sampai tiga ucapan. Indeks diperlukan pada wishes(guest\_id) dan wishes(is\_visible, created\_at).

## 6. Keamanan dan Privasi

- **SRS-SEC-01:** RLS aktif di semua tabel. Peran anonim tidak memiliki policy apa pun; akses admin hanya untuk pengguna dengan peran admin, bukan sekadar pengguna terautentikasi.
- **SRS-SEC-02:** Rute publik mengakses data dengan secret key (service role) hanya di server. Kunci ini tidak boleh memakai awalan NEXT\_PUBLIC\_ atau masuk ke repositori.
- **SRS-SEC-03:** Semua input divalidasi di server dengan skema.
- **SRS-SEC-04:** Permintaan yang mengubah data memeriksa asal (origin) untuk mencegah CSRF.
- **SRS-SEC-05:** Halaman undangan dan admin memakai noindex serta Referrer-Policy yang tidak membocorkan slug ke situs luar.
- **SRS-SEC-06:** Alamat IP untuk rate limiting disimpan dalam bentuk hash dan dihapus setelah 24 jam.
- **SRS-SEC-07:** Data tamu dan ucapan diekspor bila perlu, lalu dihapus paling lambat 6 bulan setelah acara.

## 7. Kebutuhan Non-Fungsional

| ID | Aspek | Target |
| --- | --- | --- |
| NFR-01 | Performa | Largest Contentful Paint di bawah 3 detik pada ponsel dengan 4G |
| NFR-02 | API | 95% permintaan selesai di bawah 1 detik pada 50 pengguna bersamaan |
| NFR-03 | Ketersediaan | Target 99% selama periode undangan, bergantung pada penyedia hosting |
| NFR-04 | Aksesibilitas | Kontras teks minimal 4,5:1, navigasi keyboard, teks alternatif gambar, menghormati prefers-reduced-motion |
| NFR-05 | Pratinjau link | Metadata Open Graph berisi nama mempelai, tanggal, dan gambar; tanpa nama tamu |
| NFR-06 | Kapasitas | Minimal 1.000 tamu dan 3.000 ucapan |
| NFR-07 | Pemulihan | Ekspor database manual sebelum undangan disebar dan sesudah acara |

## 8. Struktur Proyek

| Folder atau berkas | Isi |
| --- | --- |
| src/app/(public) | Sampul umum dan undangan/\[slug\] |
| src/app/(admin)/admin | login, dashboard, guests, wishes, settings |
| src/app/api | auth, guests, invitation, wishes, settings, gallery |
| src/components | ui, invitation, dashboard, guests, wishes |
| src/lib | prisma, supabase, auth, validation, security, utils |
| src/services, src/types | Logika data (Prisma) dan tipe |
| src/proxy.ts | Pengalihan sesi (middleware.ts pada Next.js 15 ke bawah) |
| prisma/ | schema.prisma, seed.ts, dan rls.sql (pendamping Supabase RLS) |
| .env.local | Rahasia lokal, tidak di-commit |

## 9. Pengujian dan Ketertelusuran

| Uji | Skenario | Hasil yang diharapkan | Acuan |
| --- | --- | --- | --- |
| T-01 | Buka /admin tanpa sesi | Dialihkan ke login | AUTH-03 |
| T-02 | Akun non-admin memanggil API admin | Ditolak 403 | AUTH-02, SEC-01 |
| T-03 | Tambah 100 nama sekaligus | 100 slug unik | GUEST-02, GUEST-04 |
| T-04 | Ubah nama tamu | Link lama tetap berlaku, nama baru tampil | GUEST-06 |
| T-05 | Buka slug acak | 404 tanpa data tamu | INV-02 |
| T-06 | Kirim 4 ucapan, termasuk bersamaan | Hanya 3 tersimpan | WISH-03 |
| T-07 | Kirim pesan berisi tag script | Tampil sebagai teks, tidak dijalankan | WISH-02 |
| T-08 | Sembunyikan ucapan | Hilang dari halaman publik | WISH-07 |
| T-09 | Baca tabel dengan kunci publik | Tidak ada data | SEC-01 |
| T-10 | Unggah berkas bukan gambar berekstensi .jpg | Ditolak | MEDIA-01 |
| T-11 | Buka undangan dari WhatsApp di Android dan iPhone | Tata letak dan musik berfungsi | INV-06 |

Versi 1 diterima bila seluruh kebutuhan berprioritas Wajib di PRD terpenuhi dan uji di atas lulus.
