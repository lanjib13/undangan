# PRD — Website Undangan Pernikahan Personal

Versi 1.3 · 30 Desember 2026 · Draf untuk ditinjau

## 1. Ringkasan

Website undangan pernikahan digital untuk penggunaan pribadi. Pemilik acara mengelola tamu melalui dashboard admin, setiap tamu mendapat URL unik yang menampilkan namanya, dan tamu dapat mengirim ucapan serta doa. Produk ini bukan SaaS dan tidak melayani banyak pasangan.

## 2. Masalah dan Tujuan

Membuat undangan bernama untuk tiap tamu secara manual memakan waktu dan rawan salah nama. Ucapan tamu juga tersebar di berbagai aplikasi.

| Tujuan | Ukuran keberhasilan |
| --- | --- |
| Undangan terasa personal | Semua link menampilkan nama tamu yang benar |
| Pengelolaan tamu cepat | 100 nama dapat ditambahkan sekaligus dalam satu kali simpan |
| Nyaman dibuka di ponsel | Cover tampil kurang dari 3 detik pada jaringan 4G |
| Ucapan terkumpul di satu tempat | Seluruh ucapan tersimpan dan dapat dimoderasi |

## 3. Pengguna

| Peran | Kebutuhan | Hak akses |
| --- | --- | --- |
| Admin (pemilik acara) | Mengelola tamu, konten, dan ucapan | Login, CRUD tamu, salin link, moderasi ucapan, pengaturan, galeri |
| Tamu | Melihat info acara dan memberi doa tanpa membuat akun | Membuka link pribadi, membaca undangan, mengirim dan membaca ucapan |

## 4. Ruang Lingkup Versi 1

**Termasuk:** satu acara, satu akun admin, satu desain, link unik per tamu, tambah tamu massal, ucapan, galeri, musik latar (opsional), dan pengaturan undangan.

**Tidak termasuk:** pembayaran, multi-tenant, pengiriman WhatsApp otomatis, RSVP, impor/ekspor Excel, QR code, dan statistik kunjungan.

## 5. Kebutuhan Fitur

Prioritas: **Wajib** harus ada saat rilis, **Opsional** boleh menyusul.

| ID | Fitur | Deskripsi | Prioritas |
| --- | --- | --- | --- |
| FR-01 | Autentikasi admin | Login email dan password, logout, dashboard terproteksi, tanpa pendaftaran publik | Wajib |
| FR-02 | Manajemen tamu | Tambah, lihat, ubah, hapus, cari, nomor WhatsApp opsional + tombol Kirim WA manual, dan tambah massal (format `Nama` atau `Nama, NomorWA`) | Wajib |
| FR-03 | Link personal | Slug dibuat otomatis, nama diambil dari database, link dapat disalin | Wajib |
| FR-04 | Halaman undangan | Cover, kutipan pembuka opsional, mempelai, tanggal, countdown + simpan di kalender, akad dan resepsi, peta, galeri, tanda kasih (transfer & QRIS), ucapan, penutup | Wajib |
| FR-05 | Ucapan dan doa | Kirim dan tampilkan ucapan dengan nama mengikuti data tamu | Wajib |
| FR-06 | Moderasi ucapan | Admin dapat menyembunyikan atau menghapus ucapan | Wajib |
| FR-07 | Statistik dashboard | Total tamu, total ucapan, tamu terbaru, ucapan terbaru | Wajib |
| FR-08 | Pengaturan undangan | Data mempelai, orang tua, foto, kutipan pembuka opsional, jadwal, lokasi, deskripsi, urutan ucapan | Wajib |
| FR-09 | Galeri | Unggah, urutkan, beri keterangan, dan hapus foto | Wajib |
| FR-10 | Musik latar | Diputar setelah tamu menekan “Buka Undangan”, dapat dimatikan | Opsional |

## 6. Aturan Bisnis

- Ucapan langsung tampil setelah dikirim. Admin dapat menyembunyikan atau menghapusnya.
- Setiap tamu dapat mengirim maksimal 3 ucapan, masing-masing 3–500 karakter.
- Mengubah nama tamu tidak mengubah link yang sudah dibagikan.
- Menghapus tamu juga menghapus ucapannya, dengan dialog konfirmasi.
- Dua tamu boleh bernama sama, tetapi link mereka selalu berbeda.
- Siapa pun yang memegang link dapat membukanya dan mengirim ucapan atas nama tamu tersebut.

## 7. Alur Pengguna

**Admin:** login → tambah tamu → sistem membuat link → salin link → bagikan secara manual → pantau dan moderasi ucapan.

**Tamu:** buka link → lihat cover dan namanya → tekan “Buka Undangan” → baca informasi acara → kirim ucapan → ucapan tampil.

Jika link tidak valid, tamu melihat halaman “Undangan tidak ditemukan” tanpa data tamu lain.

## 8. Arah Desain

Elegant Minimalist dengan sentuhan botani:

- **Tata letak:** Mobile-first full-bleed (minimum 360 px). Pada layar desktop menggunakan *split-screen* 70/30 — panel kiri *sticky* bernuansa botani (bersih di awal, lalu menampilkan nama mempelai & tanggal setelah undangan dibuka) dan panel kanan berupa kolom vertikal *scrollable* untuk isi undangan.
- **Palet warna:** Nuansa *Sacred Sanctuary Botanical* — deep olive (`#243025`), sacred forest (`#344335`), sage green (`#4F6150`), warm parchment ivory (`#F7F3EA`), cream (`#EFE9DC`), antique champagne gold (`#B89B6A` / `#D4BE92`), dan kaligrafi *Bismillahirrahmanirrahim*.
- **Tipografi & motion:** Judul serif (`Cormorant Garamond`) + isi sans-serif (`Plus Jakarta Sans`), scroll parallax halus (`translate3d` + `requestAnimationFrame`), reveal `IntersectionObserver`, tekstur kertas linen, bingkai lengkung ganda (*sacred arch*), dan bilah navigasi cepat minimalis (semua animasi menghormati `prefers-reduced-motion`).
- **Komponen & motion:** Bingkai *cartouche* lembut pada cover/hero, kartu berujung membulat dengan border tipis, lengkungan *inverted U-arch* pada kartu acara, tombol minimal, animasi fade-in halus yang menghormati `prefers-reduced-motion`, dan tanpa gradasi berlebihan.
- **Adaptif dengan atau tanpa foto:** Tetap tampil utuh dan elegan baik ketika foto mempelai/cover/galeri diunggah maupun saat dikosongkan (otomatis menampilkan ornamen/monogram botani, dan galeri disembunyikan bila kosong).
- **Detail editorial tambahan:** Kutipan/ayat pembuka rata kanan (opsional, disembunyikan jika kosong) dan tautan **Simpan di Kalender** (Google Calendar) di bawah countdown.

## 9. Kriteria Penerimaan

| No | Kriteria | Fitur |
| --- | --- | --- |
| 1 | Admin dapat login; pengunjung tanpa sesi tidak dapat membuka dashboard | FR-01 |
| 2 | Admin dapat menambah satu atau banyak tamu | FR-02 |
| 3 | Setiap tamu memiliki URL unik yang menampilkan namanya | FR-03 |
| 4 | URL tidak valid menampilkan halaman tidak ditemukan | FR-03 |
| 5 | Seluruh bagian undangan tampil baik di ponsel, tablet, dan desktop | FR-04 |
| 6 | Ucapan tersimpan dan tampil dengan nama tamu yang benar | FR-05 |
| 7 | Ucapan yang disembunyikan atau dihapus tidak tampil di publik | FR-06 |
| 8 | Angka statistik sesuai isi database | FR-07 |
| 9 | Perubahan pengaturan dan galeri terlihat di undangan | FR-08, FR-09 |

## 10. Tahapan Rilis

| Tahap | Isi | Hasil |
| --- | --- | --- |
| M1 | Setup, database, keamanan, login | Admin dapat masuk |
| M2 | Manajemen tamu dan link unik | Link siap dibuat |
| M3 | Halaman undangan dan ucapan | Alur tamu berjalan |
| M4 | Dashboard, pengaturan, galeri, musik | Konten dapat dikelola |
| M5 | Pengujian, deploy ke Vercel, domain | Siap dibagikan |

Targetkan M5 selesai paling lambat 2 minggu sebelum link pertama dikirim.

## 11. Risiko

| Risiko | Mitigasi |
| --- | --- |
| Link diteruskan ke orang lain | Batas ucapan per tamu dan moderasi |
| Spam ucapan | Rate limiting dan validasi |
| Layanan gratis dibatasi atau dijeda | Cek batas paket Supabase dan Vercel sebelum rilis, pantau selama periode undangan |
| Foto besar memperlambat halaman | Kompresi dan optimasi gambar |
| Data hilang | Cadangkan database sebelum dan sesudah menyebar undangan |

## 12. Pengembangan Lanjutan

RSVP dan jumlah hadir, impor/ekspor Excel, QR code, tombol bagikan ke WhatsApp, status undangan dibuka, dan statistik kunjungan.

## 13. Asumsi yang Perlu Dikonfirmasi

- Batas 3 ucapan per tamu dan 500 karakter per ucapan.
- Ucapan tampil tanpa persetujuan admin terlebih dahulu.
- Bahasa antarmuka Indonesia dan zona waktu bawaan WIB.
- Data tamu dihapus paling lambat 6 bulan setelah acara.

Rincian teknis (arsitektur, database, API, keamanan, dan pengujian) ada di dokumen SRS.
