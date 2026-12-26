# Instagram: feed, Story, dan sorotan

Panduan supaya semua gambar dan caption @prasetyawebworks tetap satu gaya. Generatornya ada di [`tools/instagram/`](../tools/instagram/). Folder itu terpisah dari situs: punya `package.json` sendiri dan tidak ikut ter-deploy.

## Membuat gambar

Butuh Node 22+ dan Google Chrome. Perintah ini diuji di macOS (render memakai GPU lewat Metal).

```sh
cd tools/instagram
npm install                              # sekali saja
npm run build                            # semua gambar
npm run build -- feed/2-paket            # hanya yang id-nya berawalan ini
npm run build -- sorotan sampul/kontak   # boleh lebih dari satu
```

Hasilnya PNG siap unggah di `tools/instagram/out/` (tidak masuk git).

| Folder | Isi | Ukuran |
|---|---|---|
| `feed/` | 3 postingan pertama, 13 slide | 1080×1350 |
| `sorotan/` | Satu Story per sorotan: Paket, Cara Kerja, Kontak | 1080×1920 |
| `harian/` | 12 Story versi panjang, satu pesan per Story | 1080×1920 |
| `sampul/` | 6 sampul sorotan | 1080×1920 |

Generator berhenti dengan pesan error kalau harga, estimasi, enam langkah, email, atau nomor WhatsApp di `slides.js` sudah tidak ada di situs. Teks lain, seperti isi paket, tetap harus dicek sendiri.

### Isi folder

| File | Isi |
|---|---|
| `slides.js` | Semua teks, warna, objek, dan posisinya. Biasanya hanya file ini yang diubah |
| `models.js` | Objek 3D dan susunannya (`SCENES`) |
| `page.js` | Gradasi, lantai tegel, ikon blur, cahaya, posisi ikon bawaan (`ICON_SPOTS`) |
| `style.css` | Ukuran huruf, blok warna, tata letak teks |
| `covers.js` | Ikon sampul sorotan (SVG) |
| `screens/` | Tampilan situs dan template di layar laptop dan HP. Perbarui dengan `npm run screens` |

### Menambah slide

Tambahkan entri di `slides.js`, lalu render id-nya saja sampai pas:

```js
'feed/4-domain-1': {
	theme: 'cream',                  // cream, navy, atau orange
	scene: 'box',                    // objek 3D, lihat daftar di bawah
	cy: 945,                         // baris piksel tempat tengah objek; besar = turun
	zoom: 0.8,                       // besar objek
	layout: 'cover',                 // posisi ikon blur: cover, package, step
	icons: ['globe', 'tag'],         // dua ikon Font Awesome sesuai tema
	html: `${title('Domain Itu', 'Alamat Website')}<p>Satu atau dua baris penjelas.</p>`,
},
```

- Slide yang id-nya hanya beda angka terakhir menjadi satu carousel dan gradasinya otomatis menyambung.
- Story: tambahkan `story: true`. Posisi ikon bawaannya `story`, `storyList`, `storyHeading`, atau tulis sendiri di `iconSpots` (`[kiri, atas, ukuran, putaran, blur]`).
- Objek yang tersedia: `hero` (laptop dan HP), `box` (kotak paket), `one` (satu halaman), `five` (lima halaman), `custom` (balok), `chat` dan `solo` (HP berisi chat), `stairs`, `pick`, `pay`, `data`, `key`, `live` (langkah pesan), `cal` (kalender), `mail` (amplop).
- `chat` memilih isi percakapan (`paket`, `pesan`, `umum`), ditulis di `CHAT` dalam `models.js`.

## Gaya visual

Warna dan font mengikuti [design.md](design.md).

| Bagian | Aturan |
|---|---|
| Warna tema | Satu carousel satu tema. Krem (perkenalan harga), navy (proses), oranye (perkenalan dan kontak) |
| Latar | Gradasi warna brand, lantai tegel khas hero situs dengan warna senada, bintik halus |
| Logo | Kiri atas di feed (tinggi 76px), 84px di Story. Tanpa bidang navy di belakangnya. Pakai logo putih di tema navy |
| Judul | Figtree, 72px di sampul feed, 58px di slide langkah, 80px di Story. Huruf Awal Kapital hanya di judul |
| Isi | Plus Jakarta Sans, 29–31px di feed, 33–35px di Story |
| Blok warna | Hanya di baris kedua judul sampul atau Story utama. Slide isi memakai teks oranye saja (`title(..., true)`) |
| Objek 3D | Bentuk ubin logo, laptop dan HP yang realistis, isi layar dari situs atau template asli |
| Ikon blur | Dua per slide, sesuai tema isi, di belakang objek dan tidak menimpa teks |
| Story | Boleh beda dari feed. Rata teks divariasikan: tengah, kiri, kanan, kartu, atau jalur |

Yang sudah dicoba dan ditolak: font serif sebagai kombinasi, garis bawah spidol, judul terlalu besar, blok warna di semua slide, bidang navy di belakang logo.

Di Story, kosongkan sekitar 250px di atas dan 340px di bawah dari teks penting karena tertutup tombol Instagram.

## Sorotan

Urutan sampul: Paket, Template, Cara Kerja, Edukasi, Tanya Jawab, Kontak. Satu sorotan cukup satu Story ringkas; Story panjang di `harian/` dipakai untuk unggahan harian.

| Sorotan | Isi | Status gambar |
|---|---|---|
| Paket | Tiga paket, harga, estimasi | `sorotan/paket` |
| Cara Kerja | Enam langkah sebagai jalur | `sorotan/cara-kerja` |
| Kontak | WhatsApp, email, situs | `sorotan/kontak` |
| Template | Contoh template per kategori | Belum dibuat |
| Edukasi | Istilah dasar: domain, hosting, email bisnis | Belum dibuat |
| Tanya Jawab | Ambil dari FAQ situs | Belum dibuat |

Tautan di gambar tidak bisa diketuk. Saat mengunggah, tambahkan stiker tautan ke situs atau WhatsApp.

## Caption

- Satu paragraf pendek, bahasa alami: profesional tetapi santai. Pakai "kamu" dan "kami".
- Kalimat lengkap (subjek dan predikat jelas), ejaan sesuai EYD.
- Pembaca umum: bisnis, brand, dan organisasi. Jangan menyebut UMKM.
- Pakai istilah yang sama dengan situs, misalnya "harga jelas sejak awal" dan "siap tampil".
- Tutup dengan satu ajakan: lihat link di bio atau tanya via WhatsApp.
- Lima tagar: `#prasetyawebworks #jasawebsite #jasapembuatanwebsite #websiteprofesional` dan satu sesuai topik.
- Jangan menjanjikan hal yang tidak ada di situs, dan jangan mengarang testimoni atau angka.

### Caption yang sudah tayang

**1. Perkenalan**

> Bikin website itu tidak harus ribet, kok. Kamu tinggal pilih template dan kirim datanya, lalu kami sesuaikan dengan logo dan warna brand-mu. Urusan domain dan hosting juga kami bantu sampai website-mu siap tampil, baik untuk bisnis, brand, maupun organisasi. Yuk, lihat pilihan template-nya lewat link di bio, atau tanya dulu via WhatsApp juga boleh.
>
> #prasetyawebworks #jasawebsite #jasapembuatanwebsite #websiteprofesional #templatewebsite

**2. Paket & harga**

> Di Prasetya Webworks, harganya jelas sejak awal, mulai dari Rp249.000. Paket Starter dan Business sudah termasuk domain dan hosting tahun pertama, lalu biaya perpanjangannya kami informasikan terpisah. Kalau kebutuhanmu lebih khusus, ada Paket Custom. Masih bingung pilih yang mana? Cerita saja ke kami via WhatsApp, link-nya ada di bio.
>
> #prasetyawebworks #jasawebsite #jasapembuatanwebsite #websiteprofesional #hargawebsite

**3. Cara pesan**

> Pesan website di Prasetya Webworks cuma enam langkah, dari pilih template sampai siap tampil. Paket Starter kami kerjakan dalam 1–3 hari kerja dan Paket Business 3–7 hari kerja, dihitung sejak data lengkap dan pembayaran diterima. Jadi, kamu bisa mulai siapkan logo, foto, dan teksnya dari sekarang. Kalau ada yang belum jelas, tanya kami via WhatsApp, ya.
>
> #prasetyawebworks #jasawebsite #jasapembuatanwebsite #websiteprofesional #carapesanwebsite

## Sumber fakta

Harga, isi paket, estimasi, dan langkah kerja selalu dari [`src/i18n/content.ts`](../src/i18n/content.ts); kontak dari [`src/config/site.ts`](../src/config/site.ts). Jangan memakai catatan brand di `prasetya-platform`: per 2026-12-26 isinya masih paket, harga, dan domain lama.

Kalau harga di situs berubah: ubah `PRICE` di `slides.js`, render ulang, ganti Story sorotan Paket, dan perbaiki caption postingan harga.

## Sebelum mengunggah

- [ ] Harga dan estimasi sama dengan situs yang sedang tayang.
- [ ] Teks terbaca di ukuran layar HP dan tidak tertimpa objek atau ikon.
- [ ] Slide carousel diunggah berurutan supaya gradasinya menyambung.
- [ ] Caption satu paragraf dan lima tagar.
