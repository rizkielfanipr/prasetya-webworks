# Katalog Template

Source template dikelola di repo private **`prasetya-wp-templates`**. Repo Webworks hanya menyimpan snapshot template berstatus `published` yang dihasilkan workflow; jangan mengedit data atau thumbnail katalog secara manual.

## Sumber dan hasil sinkronisasi

```text
prasetya-wp-templates/templates/<kode>-<slug>/
├── manifest.json
├── thumbnail.webp
└── kit/
    ├── template.json
    ├── style.css
    └── assets/
            │ merge ke main
            ▼
WordPress preview /template-<kode>/
            │ status published
            ▼
prasetya-webworks/
├── src/data/templates.json
├── src/data/live-previews.json
└── public/images/templates/<kode>.webp
```

`manifest.json` adalah sumber metadata katalog:

```json
{
  "code": "0219",
  "name": "Sore Coffee",
  "type": "Coffee Shop & Cafe",
  "category": "food-lifestyle",
  "pages": 1,
  "status": "published"
}
```

Kode empat digit bersifat permanen. Template milik sendiri dimulai dari `0219`; kode `0001`–`0218` adalah rentang historis katalog lama dan tidak dipakai ulang.

## Status

| Status | Disimpan di Git | WordPress preview | Katalog Webworks |
|---|---:|---:|---:|
| `draft` | Ya | Tidak | Tidak |
| `preview` | Ya | Ya | Tidak |
| `published` | Ya | Ya | Ya |

Perubahan ke `main` menjalankan validasi, import/update WordPress, pemeriksaan HTTP, dan pembuatan thumbnail. Sinkronisasi Webworks hanya mengambil template `published` yang mempunyai thumbnail.

## Kategori

Slug kategori tetap mengikuti teks bilingual di `src/i18n/content.ts`:

| Slug | Label ID | Label EN |
|---|---|---|
| `business-technology` | Bisnis & Teknologi | Business & Technology |
| `creative-portfolio` | Kreatif & Portofolio | Creative & Portfolio |
| `food-lifestyle` | Kuliner & Gaya Hidup | Food & Lifestyle |
| `health-sports` | Kesehatan & Olahraga | Health & Sports |
| `property-construction` | Properti & Konstruksi | Property & Construction |
| `travel-events` | Travel & Acara | Travel & Events |
| `education-community` | Pendidikan & Komunitas | Education & Community |

Kategori baru memerlukan perubahan terkoordinasi di kedua repo agar label ID dan EN tersedia sebelum manifest diterbitkan.

## Menambah template

1. Buat folder dengan kode berikutnya di `prasetya-wp-templates`.
2. Isi `manifest.json` dengan status `draft`, lalu tambahkan kit dan seluruh aset lokal.
3. Jalankan `npm run validate` dan buka pull request.
4. Ubah status menjadi `preview` untuk memasangnya di WordPress tanpa menampilkan kartu katalog.
5. Periksa desktop dan mobile pada `/template-<kode>/`.
6. Ubah status menjadi `published`. Workflow menyinkronkan metadata dan thumbnail ke Webworks, lalu deploy Webworks berjalan seperti biasa.

## Aturan aset

- Media lokal dirujuk sebagai `ASSET/<nama-file>`; attachment ID dapat memakai `ASSET_ID/<nama-file>`.
- Jangan menyertakan installer PHP atau JavaScript executable dalam bundle.
- SVG harus bebas script, event handler, `foreignObject`, dan referensi eksternal.
- Gambar dummy harus milik Prasetya atau boleh didistribusikan. Ganti dengan aset klien sebelum website produksi.
- Thumbnail 640×400 WebP dibuat otomatis dari preview dan tidak diedit manual di Webworks.
