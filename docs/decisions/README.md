# Architecture Decision Records (ADR)

Setiap ADR mencatat **satu** keputusan teknis: konteks, keputusan, dan konsekuensinya. Formatnya mengikuti [Michael Nygard](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions).

| No | Keputusan | Status |
|---|---|---|
| [0001](0001-static-astro-on-cpanel.md) | Website statis Astro di shared hosting cPanel | Hosting superseded by 0014 |
| [0002](0002-deploy-ssh-rsync.md) | Deploy lewat SSH + rsync dari GitHub Actions | Accepted |
| [0003](0003-subfolder-router.md) | Domain utama dilayani dari subfolder lewat `.htaccess` pengarah | Superseded by 0014 |
| [0004](0004-wordpress-multisite-previews.md) | Live preview template memakai WordPress Multisite (subdirectory) | Accepted |
| [0005](0005-template-catalog-data.md) | Katalog dari kit tanpa Elementor Pro, dengan kode template tetap | Superseded by 0016 |
| [0006](0006-english-urls.md) | Semua URL dan anchor berbahasa Inggris | Accepted |
| [0007](0007-component-structure.md) | Komponen per section, gaya di-scope, type check di CI | Accepted |
| [0008](0008-enforced-conventions.md) | Konvensi kode ditegakkan oleh alat dan AGENTS.md | Accepted |
| [0009](0009-disewain-shadcn-design-system.md) | Design system Disewain dengan primitive bergaya shadcn | Accepted |
| [0010](0010-package-orders-via-whatsapp.md) | Pemesanan dan konsultasi lewat WhatsApp | Accepted |
| [0011](0011-seo-metadata.md) | Metadata SEO, sitemap dan data terstruktur | Accepted |
| [0012](0012-online-payment-through-platform.md) | Pembayaran online lewat Prasetya Platform | Proposed |
| [0013](0013-domain-availability-via-rdap.md) | Cek ketersediaan domain lewat RDAP | Accepted |
| [0014](0014-static-site-on-vps.md) | Website dilayani dari VPS Prasetya Platform | Accepted |
| [0015](0015-order-configurator.md) | Konfigurator pesanan dengan konfirmasi WhatsApp | Accepted |
| [0016](0016-owned-template-pipeline.md) | Template milik sendiri diterbitkan dari repo private | Accepted |
| [0017](0017-hero-three-scenes.md) | Hero tiga adegan dari bentuk logo, dengan GSAP | Accepted |
| [0018](0018-figtree-headings.md) | Figtree untuk judul dan logo 3D | Accepted |

## Menulis ADR baru

1. Salin format ADR yang ada, beri nomor berikutnya: `NNNN-judul-singkat.md`.
2. Isi **Konteks → Keputusan → Konsekuensi**. Cukup singkat.
3. Tambahkan baris ke tabel di atas.
4. Kalau keputusan baru menggantikan yang lama, ubah status ADR lama menjadi `Superseded by NNNN`. Jangan menghapusnya.
