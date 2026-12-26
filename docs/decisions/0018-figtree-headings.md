# 0018. Figtree untuk judul dan logo

- **Status:** Accepted
- **Tanggal:** 2026-12-26

## Konteks

[ADR 0009](0009-disewain-shadcn-design-system.md) memilih Raleway untuk judul. Huruf "w" yang bersilang dan angkanya yang naik turun terlihat aneh di ukuran besar, terutama pada "1–3" dan harga.

## Keputusan

`--font-display` dan `--font-serif` memakai Figtree: angkanya sejajar, punya huruf miring asli, dan jarak antar kata tetap lega dengan tracking yang ada. Plus Jakarta Sans tetap untuk teks isi; di ukuran hero jarak katanya terlalu rapat.

Wordmark logo ikut memakai Figtree, dan simbolnya dibuat 3D sederhana: tiga ubin menjadi balok dengan satu sisi gelap, titiknya menjadi bola. Versi isometrik ditolak karena huruf P-nya tidak terbaca lagi di ukuran favicon.

## Konsekuensi

- Semua judul ikut berubah lewat dua token itu. Bagian lain ADR 0009 tetap berlaku.
- Wordmark logo tetap berupa path, jadi tidak bergantung pada font yang dimuat.
- Favicon, ikon iOS dan `og-image.png` dibuat ulang dari simbol baru. Gambar pratinjau link memakai logo asli di latar krem, tiga fakta yang sama dengan hero, dan tegel dari bentuk logo.
