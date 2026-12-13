# ADR 0015 — Konfigurator pesanan dengan konfirmasi WhatsApp

## Status

Accepted — 13 Desember 2026. Menggantikan [ADR 0013](0013-domain-availability-via-rdap.md) dan bagian dialog bayar di [ADR 0012](0012-online-payment-through-platform.md) untuk alur `/order/`.

## Konteks

Paket kini Starter (Rp249.000), Business (Rp499.000) dan Paket Custom (harga custom). Pelanggan perlu memilih ekstensi domain dengan biaya tambahan dan add-on (berjumlah atau tahunan), sehingga harga akhir tidak lagi sama dengan harga paket. Platform hanya mengenal harga paket, jadi pembayaran online tidak bisa menagih total yang benar. Domain dan harganya juga harus dicek admin sebelum pelanggan membayar.

## Keputusan

- Alur: kartu harga → katalog (`/templates/?package=starter|business`) → "Gunakan Desain" → `/order/?template=<kode>` → Domain, Add-on, Informasi Pemesan, Review → pesan WhatsApp. Verifikasi, pembayaran manual dan onboarding dilakukan tim setelah pesan masuk. Paket Custom langsung ke konsultasi WhatsApp.
- Aturan bisnis ada di `src/data/order-options.ts` (harga paket dan haknya, domain, add-on, batas jumlah). Teks yang terlihat pelanggan tetap di `content.ts`. Harga diubah di satu tempat itu.
- Harga dihitung ulang setiap kali dari konfigurasi oleh `src/scripts/order-pricing.ts` (fungsi murni, diuji `npm test`). Total tidak pernah disimpan. Add-on yang sudah termasuk paket tidak bisa dipilih dan tidak dihitung. Layanan berdasarkan penawaran masuk pesan, bukan total.
- Rekomendasi upgrade muncul bila Starter + add-on ≥ harga Business dan Business memenuhi kebutuhan yang sama dengan total tidak lebih mahal. Upgrade hanya terjadi saat pelanggan menekan tombolnya.
- Draft nonpribadi (paket, template, domain, add-on, langkah) disimpan di `localStorage` dengan `schemaVersion` dan divalidasi ulang saat dimuat. Nama, email, WhatsApp dan catatan hanya ada di form dan tidak masuk URL, storage, atau analytics.
- Ketersediaan domain tidak dicek otomatis (RDAP dihapus). Halaman tidak pernah menampilkan "tersedia"; tim mengonfirmasi sebelum pembayaran.
- Dialog "Langsung bayar" dihapus dari alur ini. `checkout.ts` dan `/order/status/` tetap ada untuk fase berikutnya, ketika platform bisa menghitung add-on.

## Konsekuensi

- ✅ Satu alur pemesanan (modal paket dihapus), harga mudah diubah, dan logika harga teruji.
- ✅ Tidak ada data pribadi yang tersimpan di browser.
- ⚠️ Belum ada pesanan tercatat sebelum pelanggan mengirim pesan WhatsApp; membuka WhatsApp bukan bukti pesanan.
- ⚠️ Harga di konfigurator adalah estimasi dan harus sama dengan harga yang dipakai tim. Kalau harga paket berubah, ubah `order-options.ts` dan `content.ts` bersamaan (tes memeriksa keduanya cocok).
- ⚠️ Syarat & Ketentuan dan Kebijakan Privasi belum ada, jadi persetujuan di Review hanya menyatakan pesanan akan diverifikasi lewat WhatsApp.
