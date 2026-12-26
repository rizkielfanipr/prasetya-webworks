# 0017. Hero tiga adegan dari bentuk logo, dengan GSAP

- **Status:** Accepted
- **Tanggal:** 2026-12-26

## Konteks
Tiga slide hero lama memakai tata letak dan latar yang sama, dan gambar utamanya mockup umum. Harga, waktu pengerjaan dan pilihan template tersebar di slide yang berbeda, jadi pengunjung yang tidak menunggu hanya melihat satu.

## Keputusan
- Tetap carousel tiga slide yang berpindah otomatis, tetapi tiap slide punya warna dan adegan sendiri, diambil dari logo Ubin (lihat [design.md](../design.md)):
  1. **Krem:** poster dengan judul selebar layar di atas lantai tegel dari bentuk logo, mengacu pada tegel kunci Yogyakarta. Beberapa tegel berputar seperempat putaran secara bergantian. Slide ini sengaja tidak menampilkan template: pemilik ingin pembuka yang sederhana, dan template sudah punya slide sendiri.
  2. **Navy:** dinding template dari semua kategori yang terus bergerak.
  3. **Oranye:** langkah pemesanan sebagai tangga, dinaiki titik logo.
- Latar tiap slide memakai bentuk logo berukuran besar yang satu nada dengan warna slide dan memudar ke arah judul; navy dan oranye ditambah gradasi radial. Semuanya CSS (`--hero-pattern`), tanpa file gambar.
- Tiga fakta (harga, waktu, kategori) tampil di semua slide.
- Animasi berurutan memakai **GSAP**. Framer Motion ditolak karena membutuhkan React, yang tidak dipakai situs ini. Dinding template cukup dengan CSS.

## Konsekuensi
- ✅ Dengan `prefers-reduced-motion`, slide hanya berganti saat diminta dan adegannya langsung jadi. Tanpa JavaScript, slide 1 tampil utuh.
- ✅ Pergantian berhenti saat hero di luar layar, tab disembunyikan, atau tombol jeda ditekan.
- ⚠️ GSAP menambah sekitar 29 KB (gzip) di halaman home.
