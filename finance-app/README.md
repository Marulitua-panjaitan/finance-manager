# DuitGue — Personal Finance Manager

Aplikasi web manajemen keuangan pribadi. Responsive (mobile-first), dapat dipasang sebagai PWA, dengan multi akun, budget bulanan, target tabungan, grafik, dan laporan PDF.

**Stack:** Next.js 14 (App Router) · Supabase (Auth + Postgres + RLS) · Tailwind CSS · Chart.js · jsPDF

## 1. Buat proyek Supabase

1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu jalankan (RUN). Ini membuat semua tabel, Row Level Security, trigger, dan fungsi bantu.
3. Buka **Project Settings → API**, salin `Project URL` dan `anon public key`.
4. (Opsional) Di **Authentication → URL Configuration**, tambahkan URL aplikasi Anda (mis. `http://localhost:3000`, atau domain produksi) sebagai Redirect URL — dibutuhkan untuk konfirmasi email & reset password.

## 2. Konfigurasi environment

```bash
cp .env.example .env.local
```

Isi `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxxxxxxxxxxxxx
```

## 3. Install & jalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Daftar akun baru — kategori default (Gaji, Makan & Minum, Transportasi, dll.) otomatis dibuat lewat fungsi `seed_default_categories`.

## 4. Build produksi

```bash
npm run build
npm run start
```

Deploy ke Vercel, Netlify, atau platform Node lain. Jangan lupa set kedua environment variable di dashboard hosting Anda.

## Fitur

- **Login & Register** — Supabase Auth (email/password), lupa kata sandi, sesi dijaga oleh middleware.
- **Multi akun** — bank, tunai, e-wallet, kartu kredit; saldo dihitung otomatis dari transaksi.
- **Transaksi** — pemasukan, pengeluaran, transfer antar akun, dengan kategori & catatan.
- **Budget bulanan** — target pengeluaran per kategori, dengan progress bar dan status status per bulan (bisa navigasi bulan).
- **Target tabungan** — target nominal + tenggat waktu, riwayat kontribusi, progress otomatis.
- **Grafik** — donut pengeluaran per kategori & tren pemasukan/pengeluaran 6 bulan (Chart.js).
- **Laporan PDF** — ringkasan bulanan lengkap (saldo akun, kategori, daftar transaksi) diunduh sebagai PDF (jsPDF).
- **Responsive & Mobile-first** — sidebar di desktop, bottom tab bar di mobile.
- **PWA** — `manifest.json` + service worker (`public/sw.js`) untuk instalasi ke home screen dan caching dasar.

## Struktur data (ringkas)

| Tabel | Keterangan |
|---|---|
| `profiles` | Nama & mata uang pengguna (1:1 dengan `auth.users`) |
| `accounts` | Akun/rekening pengguna |
| `categories` | Kategori pemasukan/pengeluaran |
| `transactions` | Semua transaksi (income/expense/transfer) |
| `budgets` | Budget per kategori per bulan |
| `savings_goals` | Target tabungan |
| `goal_contributions` | Riwayat setoran ke target tabungan |

Semua tabel dilindungi Row Level Security — setiap pengguna hanya bisa membaca/menulis datanya sendiri.

## Kustomisasi desain

Palet warna & tipografi ("DuitGue / Blueprint" — latar gelap industrial, aksen kuningan/brass, angka dalam monospace) diatur di `tailwind.config.ts` dan `src/app/globals.css`. Ubah nilai warna di sana untuk rebranding cepat.
