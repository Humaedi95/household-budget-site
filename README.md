# SakuKeluarga — Anggaran Rumah Tangga

[![SakuKeluarga](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Peringkat](https://make.fun/badge/best-household-budget-site-20261126-1457/Humaedi95/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Hadiah](https://make.fun/badge/best-household-budget-site-20261126-1457/Humaedi95/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga berbahasa Indonesia yang berjalan sepenuhnya
offline dari file statis — tanpa server, tanpa jaringan, tanpa akun.

Keluarga contoh (Keluarga Wijaya, Jakarta) mengelola pemasukan
Rp 12.500.000 per bulan: merencanakan anggaran per kategori, mencatat
pengeluaran harian, memantau tagihan rutin dan tujuan tabungan, lalu
mengevaluasi semuanya lewat kalkulator 50/30/20 dan laporan bulanan.

## Fitur

- **Ringkasan** — pemasukan, pengeluaran, sisa uang, dan status anggaran bulan ini.
- **Anggaran** — anggaran per kategori dibanding pemasukan, bisa diubah langsung.
- **Pengeluaran** — tambah, ubah, hapus, dan saring transaksi per kategori.
- **Tagihan** — tagihan rutin bulanan dan tujuan tabungan dengan progres.
- **Kalkulator** — aturan 50/30/20, simulasi "bagaimana jika", dan kalkulator
  lunasi utang.
- **Laporan** — grafik batang per kategori dan tren pengeluaran 6 bulan.

Semua data tersimpan di `localStorage` peramban; muat ulang halaman dan
datanya tetap ada. Data contoh dapat dikembalikan kapan saja dari menu
"Pulihkan data contoh".

## Menjalankan

Sajikan folder `app/` dengan server statis apa pun, misalnya:

```sh
cd app && python3 -m http.server 8080
```

Lalu buka `http://localhost:8080/`. Tidak ada langkah build.

## Lisensi

MIT © 2026 A HUMAEDI
