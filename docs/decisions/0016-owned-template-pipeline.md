# 0016. Template milik sendiri diterbitkan dari repo private

- **Status:** Accepted
- **Menggantikan:** [0005](0005-template-catalog-data.md)

## Konteks

Katalog lama berisi 218 kit pihak ketiga yang tidak lagi akan dijual. Source, metadata, thumbnail, dan proses pembuatan preview tersebar antara laptop, repo Webworks, dan WordPress sehingga mudah tidak sinkron.

## Keputusan

Template baru harus merupakan karya Prasetya dan disimpan di repo private `prasetya-wp-templates`. Merge ke `main` memvalidasi bundle, memasang atau memperbarui subsite WordPress melalui akun SSH terbatas, membuat thumbnail, lalu menyinkronkan hanya template berstatus `published` ke repo Webworks.

Webworks menyimpan snapshot hasil sinkronisasi di `src/data/templates.json`, `src/data/live-previews.json`, dan `public/images/templates/`. Kode empat digit bersifat permanen; template milik sendiri dimulai dari `0219` untuk menghindari bentrok dengan kode historis.

## Konsekuensi

- Satu perubahan source mengendalikan preview, thumbnail, dan kartu katalog.
- Bundle `draft` tidak diterbitkan; `preview` hanya tayang di WordPress; `published` juga masuk katalog.
- Webworks tidak lagi menyimpan atau menampilkan 218 template pihak ketiga.
- Workflow template memiliki deploy key tulis yang hanya berlaku untuk repo Webworks dan dapat dicabut terpisah dari akses VPS.
