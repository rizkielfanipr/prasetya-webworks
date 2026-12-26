# WordPress Preview

Live preview berjalan di WordPress Multisite mode subdirectory pada `https://preview.prasetyawebworks.id`. Template katalog memakai URL `/template-<kode>/`, misalnya `/template-0219/`. Halaman depan (`/`) diarahkan Nginx ke katalog `https://prasetyawebworks.id/templates/`.

## Konfigurasi produksi

| Bagian | Nilai |
|---|---|
| Server | VPS Prasetya |
| WordPress path | `/var/www/preview/public` |
| Pemilik file/proses | `wpreview` |
| PHP-FPM | pool terpisah `preview` |
| WordPress | Multisite subdirectory |
| Tema template | Hello Elementor |
| Plugin network | Elementor |
| Akses admin | Nginx Basic Auth pada `/wp-login.php` dan `/wp-admin/` |
| Noindex | mu-plugin `prasetya-preview-noindex.php` |
| Backup | lokal dan R2 setiap 02:45 WIB |

`wpreview` memakai shell `nologin`. Operasi manual masuk melalui alias SSH `prasetya-vps`, kemudian menjalankan WP-CLI sebagai user tersebut:

```sh
sudo -u wpreview -H wp --path=/var/www/preview/public site list
```

## Publikasi otomatis

Source dan workflow berada di repo private `prasetya-wp-templates`. GitHub Actions masuk sebagai `preview-deploy`; key-nya memakai forced command dan hanya menerima:

```text
stage <kode> <commit>
publish <kode> <commit>
```

Publisher mengambil backup, membuat subsite bila belum ada, mengaktifkan Hello Elementor, mengimpor aset dan data Elementor sebagai `wpreview`, membersihkan cache CSS, lalu mengharuskan respons HTTP 200. Perintah shell umum tidak tersedia untuk akun ini.

Importer menggunakan nama file dan SHA-256 untuk aset. Import ulang memakai attachment yang sama ketika isinya tidak berubah; isi baru dengan nama sama menghasilkan attachment baru tanpa menimpa file lama.

## Pemeriksaan setelah publish

1. Pastikan workflow `Publish previews` berhasil.
2. Periksa URL desktop dan mobile.
3. Pastikan tombol, anchor, gambar, dan konten dummy bekerja.
4. Pastikan halaman menghasilkan `noindex, nofollow`.
5. Ubah status ke `published` hanya setelah preview layak ditampilkan di katalog.

## Pemulihan

Backup dibuat sebelum setiap publish serta oleh cron harian. Jika update template lama gagal, preview yang ada tidak dihapus otomatis; pulihkan data dari backup setelah penyebabnya diketahui. Template baru yang gagal dibuat oleh satu publish akan dibersihkan oleh publisher.

Konfigurasi detail, path server, dan cara mencabut key ada di `docs/operations.md` pada repo `prasetya-wp-templates`.
