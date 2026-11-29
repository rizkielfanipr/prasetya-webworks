# 0014. Website dilayani dari VPS Prasetya Platform

- **Status:** Accepted
- **Tanggal:** 2026-11-29
- **Menggantikan:** hosting di [0001](0001-static-astro-on-cpanel.md) dan seluruh [0003](0003-subfolder-router.md). [0002](0002-deploy-ssh-rsync.md) tetap berlaku, hanya tujuannya berubah.

## Konteks
Hosting cPanel GRIV tidak diperpanjang dan sudah di-*suspend* pada 2026-11-29, jadi `prasetyawebworks.web.id` hanya menampilkan halaman suspended. DNS domain sudah pindah ke Cloudflare. Prasetya Platform sudah berjalan di VPS SumoPod `43.157.251.197` dengan Nginx ([ADR-0020 platform](../../../prasetya-platform/docs/decisions/0020-platform-on-vps.md)). Website ini tetap statis, jadi cukup disajikan Nginx tanpa PHP atau database.

## Keputusan
- Hasil build `dist/` disajikan Nginx dari `/var/www/sites/webworks` di VPS yang sama. `www` dialihkan ke domain tanpa `www`, sesuai `site` di `astro.config.mjs`. SSL dari Let's Encrypt (certbot), diperpanjang otomatis.
- CI tetap memakai rsync lewat SSH, sebagai user `sites` dengan **key khusus repo ini**. Di server key itu dikunci `rrsync` ke folder website: hanya bisa menulis ke sana, tidak bisa membaca, tidak bisa menjalankan perintah, dan tidak bisa menyentuh platform pembayaran atau folder Satamu.
- Konfigurasi Nginx ada di repo platform: `deploy/vps/nginx/sites.conf` dan `static-site.conf`.
- `.htaccess` pengarah (0003) tidak dipakai lagi: Nginx langsung menunjuk folder website.
- Live preview WordPress (`preview.`) belum dipindah dan untuk sementara offline. Itu keputusan terpisah ([0004](0004-wordpress-multisite-previews.md)).

## Konsekuensi
- ✅ Website pulih tanpa hosting tambahan, dan pola deploy hampir sama dengan sebelumnya.
- ✅ Kebocoran secret repo ini hanya berdampak pada folder website ini.
- ⚠️ Website berbagi server dengan platform pembayaran: kalau VPS mati, website ikut mati, termasuk tombol WhatsApp sebagai cadangan order. Kalau ini jadi masalah, pindahkan ke Cloudflare Pages (cukup ubah workflow dan DNS).
