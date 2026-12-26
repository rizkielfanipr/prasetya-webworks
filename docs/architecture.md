# Arsitektur

## Gambaran sistem

```
                 push ke main
Developer ─────────────────────────► GitHub ──► GitHub Actions
                                                  │ npm ci → validate (format, lint, types) → build
                                                  │ rsync via SSH
                                                  ▼
                         VPS 43.157.251.197 (Nginx, user "sites", key dikunci rrsync)
                         └─ /var/www/sites/
                            ├─ webworks/                      ← hasil build Astro (dist/)
                            └─ satamu/                        ← website Satamu (repo sendiri)

Pengunjung ──► prasetyawebworks.id ─────────────► website Astro (HTML statis)
           └─► preview.prasetyawebworks.id ─► demo template WordPress Multisite
```

- **Website utama** sepenuhnya statis: tidak ada server Node atau database. Semua halaman dibuat saat build.
- **Live preview template** adalah instalasi WordPress terpisah di VPS. Source bundle berada di repo private `prasetya-wp-templates`; workflow-nya memasang preview lalu menyinkronkan snapshot katalog ke repo ini. Lihat [wordpress-preview.md](wordpress-preview.md).

## Struktur kode

```
src/
├── config/
│   ├── site.ts                   Konstanta situs: nama, email, nomor WhatsApp, logo, sosial media, URL WordPress preview
│   └── navigation.ts             navLinks(): menu header dan footer (Template, Kenapa Kami, Cara Kerja, Paket, FAQ); di luar home, Template membuka katalog
├── styles/
│   └── global.css                Design token, gaya dasar, utilitas bersama (.section-pad, .field-row, .scroll-reveal)
├── scripts/                      Modul TypeScript yang dipakai oleh <script> komponen
│   ├── motion.ts                 prefersReducedMotion(), onScrollFrame()
│   ├── scroll-reveal.ts          initScrollReveal(): animasi muncul saat di-scroll
│   ├── template-search.ts        initTemplateSearch(): pencarian di seluruh katalog dari /templates/search.json
│   ├── carousel.ts               initCarousel(): carousel hero (9 detik per slide, panah, titik, swipe, keyboard, jeda)
│   ├── hero-floor.ts             initHeroFloor(): slide 1, lantai tegel yang polanya berputar pelan (GSAP)
│   ├── hero-stairs.ts            initHeroStairs(): slide 3, titik logo menaiki tangga proses (GSAP)
│   ├── satamu-float.ts           initSatamuFloat(): balon ajakan Satamu (muncul tertunda, bisa ditutup per sesi, tersembunyi saat hero home atau footer terlihat)
│   ├── whatsapp.ts               whatsappUrl() / openWhatsApp(): tautan dan pembuka chat WhatsApp bisnis dengan pesan siap kirim
│   ├── order-pricing.ts          Harga, validasi input dan draft pesanan tanpa DOM (diuji order-pricing.test.ts, `npm test`)
│   ├── order-message.ts          orderMessage(): teks pesan WhatsApp pesanan
│   ├── order-draft.ts            loadDraft()/saveDraft(): draft pesanan nonpribadi di localStorage
│   ├── order-configurator.ts     initOrderConfigurator(): perilaku halaman /order/ (ADR 0015)
├── components/
│   ├── layout/                   Dipakai semua halaman
│   │   ├── AnnouncementBar.astro Bar pengumuman di atas header (site.announcement), bisa ditutup
│   │   ├── SiteHeader.astro      Header + navigasi + menu mobile + pemilih bahasa; `checkout` (halaman order): hanya logo, bahasa, dan link bantuan WhatsApp
│   │   ├── SiteFooter.astro
│   │   ├── SatamuFloat.astro     Ikon Satamu + balon "Ingin buat undangan digital?" di atas tombol WhatsApp (dipasang di Layout, tautan ke site.satamu.url)
│   │   └── WhatsAppFloat.astro   Tombol konsultasi melayang (dipasang di Layout)
│   ├── ui/                       Komponen generik tanpa pengetahuan domain
│   │   ├── CtaBanner.astro       Banner ajakan gelap (home #contact dan akhir katalog)
│   │   ├── SectionIntro.astro    Judul section "judul <em>penekanan</em>" + deskripsi; layout `center`, `split` atau `stack`
│   │   ├── PageHero.astro        Kepala halaman dalam (katalog, order): breadcrumb, eyebrow + ikon (slot `icon`), judul dengan stabilo, catatan kanan; `compact` untuk halaman tugas
│   │   ├── FilterChips.astro     Deretan filter pill (mode link atau tombol)
│   │   └── Pagination.astro      Navigasi halaman bernomor
│   ├── home/                     Halaman home, satu file per section
│   │   ├── HomePage.astro        Menyusun semua section + animasi reveal
│   │   ├── HeroSection.astro     Carousel 3 slide: teks di hero.slides (content.ts), link dan tema di slideSetup; tiga fakta tampil di semua slide
│   │   ├── HeroFloorScene.astro  Visual slide 1: lantai tegel dari bentuk logo, hiasan saja
│   │   ├── HeroWallScene.astro   Visual slide 2: dinding template bergerak (CSS saja)
│   │   ├── HeroStairsScene.astro Visual slide 3: tangga langkah pemesanan
│   │   ├── PartnersSection.astro (disembunyikan, lihat flag showPartners)
│   │   ├── WhyUsSection.astro    "Kenapa Memilih Kami?" (#why-us), di antara Template dan Cara Kerja
│   │   ├── PricingSection.astro
│   │   ├── TemplatesSection.astro
│   │   ├── FaqSection.astro
│   │   ├── ContactSection.astro  Banner ajakan penutup (#contact): ke #packages atau konsultasi WhatsApp
│   │   └── TestimonialsPanel.astro   Section testimoni, disembunyikan lewat `showTestimonials`
│   ├── order/                    OrderPage (konfigurator 4 langkah /order/) dan OrderStatusPage (/order/status/)
│   ├── legal/                    LegalPage: /terms/ dan /privacy/ (ID + EN), sementara "Segera hadir", noindex dan di luar sitemap
│   └── templates/                Domain katalog template
│       ├── TemplateCard.astro
│       └── TemplateCatalogPage.astro
├── data/
│   ├── templates.json            Snapshot metadata template published dari repo template
│   ├── live-previews.json        Snapshot kode preview published
│   ├── templates.ts              Helper: urutan, kategori, path, pagination
│   └── order-options.ts          Aturan pesanan: harga paket, domain, add-on, batas jumlah (ADR 0015)
├── i18n/
│   └── content.ts                Semua teks UI, objek `id` dan `en` dengan struktur sama
├── layouts/
│   └── Layout.astro              <head>, hreflang, global.css, WhatsAppFloat
└── pages/                        Rute: hanya meneruskan locale/parameter ke komponen halaman
```

### Prinsip pembagian

- **`pages/` tipis.** Setiap file rute hanya memanggil komponen halaman (`HomePage`, `TemplateCatalogPage`) dengan `locale` dan parameter. Versi ID dan EN memakai komponen yang sama.
- **Satu komponen, satu tanggung jawab.** Markup, gaya (`<style>` scoped), dan perilaku (`<script>`) sebuah bagian berada di file yang sama.
- **Logika yang dipakai lebih dari satu komponen** dipindah ke `src/scripts/`. Contohnya, `whatsappUrl` dipakai oleh `CtaBanner` dan `OrderPage`, sedangkan `loadDraft()`/`saveDraft()` di `order-draft.ts` dipakai oleh katalog dan `OrderPage`.
- **Komponen saling berkomunikasi lewat atribut data**, bukan lewat variabel global. Contoh: `OrderPage` menaruh teks untuk script-nya di `<script type="application/json" data-order-text>`.
- **Konstanta** (email, logo, URL preview) hanya ada di `src/config/site.ts`.

## Rute

| Rute | File | Komponen |
|---|---|---|
| `/`, `/en/` | `pages/index.astro`, `pages/en/index.astro` | `HomePage` |
| `/templates/` | `pages/templates/index.astro` | `TemplateCatalogPage` |
| `/templates/page/<n>/` | `pages/templates/page/[page].astro` | `TemplateCatalogPage` |
| `/templates/<category>/` | `pages/templates/[category].astro` | `TemplateCatalogPage` |
| `/templates/<category>/page/<n>/` | `pages/templates/[category]/page/[page].astro` | `TemplateCatalogPage` |
| `/en/templates/...` | `pages/en/templates/...` | Struktur sama untuk EN |
| `/order/`, `/en/order/` | `pages/order.astro`, `pages/en/order.astro` | `OrderPage` |
| `/templates/search.json` | `pages/templates/search.json.ts` | Indeks pencarian katalog (`templateSearchIndex()`), dipakai ID dan EN |

Daftar halaman katalog dibuat oleh `getStaticPaths()` dari data, jadi menambah template atau kategori otomatis menambah halaman.

**Konvensi URL:** semua path dan anchor berbahasa Inggris, dengan bentuk jamak untuk koleksi (`templates`). Anchor di home: `#why-us`, `#packages`, `#templates`, `#faq`, `#contact`, `#partners`, `#top`. Lihat [ADR 0006](decisions/0006-english-urls.md).

## Bahasa (i18n)

- Bahasa default **Indonesia** tanpa prefix (`/`), Inggris dengan prefix `/en/`. Diatur di `astro.config.mjs` (`prefixDefaultLocale: false`).
- Semua teks ada di `src/i18n/content.ts`. Objek `content.id` dan `content.en` **wajib** punya struktur yang sama, karena TypeScript memakai kunci `content.id` sebagai acuan tipe, misalnya untuk `TemplateCategory`.
- Komponen menerima prop `locale` lalu mengambil `content[locale]`.
- Teks dengan placeholder memakai `{nama}` lalu diganti dengan `.replace()`, contoh `'Halaman {page}'`.
- `Layout` dan `SiteHeader` menerima `alternates` (path halaman yang sama di tiap bahasa) untuk `hreflang` dan pemilih bahasa.

## Alur data katalog template

```
prasetya-wp-templates ──► WordPress preview ──► snapshot templates.json + thumbnail
                                                        │
                 ┌──────────────────────────────────────┘
                 ▼
            templates.ts ──► urutan "Semua" diselang-seling antarkategori
                                       │
                ┌──────────────────────┴──────────────────────┐
                ▼                                             ▼
   TemplatesSection (home)                     TemplateCatalogPage (/templates/...)
   6 template per tab, FilterChips mode tombol FilterChips mode link + Pagination
   tombol "Lihat semua" → katalog              12 per halaman (CATALOG_PAGE_SIZE)
```

## Alur pemesanan / konsultasi

Lihat [ADR 0015](decisions/0015-order-configurator.md).

1. **Paket:** tombol "Pilih Paket" Starter dan Business di `PricingSection` membuka katalog `/templates/?package=<id>`. Katalog menyimpan paket di draft (`order-draft.ts`) dan menampilkannya di atas daftar, jadi filter dan pagination tidak menghilangkannya. Paket Custom (`customPackage`) membuka konsultasi WhatsApp.
2. **Template:** "Gunakan Desain" di kartu template (home, katalog, hasil pencarian) membuka `/order/?template=<kode>` (`orderPath()`). `?package=` juga diterima. Setelah dibaca, parameter dihapus dari URL.
3. **Konfigurator `/order/`:** Domain → Add-on → Informasi Pemesan → Review, dengan ringkasan harga di kanan (di bawah form dan bar total menempel di layar ≤ 1000 px). Tanpa paket atau template, halaman meminta memilihnya dulu. Harga dari `order-pricing.ts`, aturan dari `order-options.ts`. Halaman ini `noindex` dan tidak memakai tombol melayang (`hideFloats`).
4. **Konfirmasi:** Review membuka WhatsApp ke `site.whatsapp` dengan pesan dari `orderMessage()`. Pembayaran manual setelah tim memverifikasi.
5. **Banner `#contact`:** "Buat Website Sekarang" menuju `#packages`; "Konsultasi Gratis" membuka WhatsApp. Hero, tombol WhatsApp melayang dan CTA katalog mengarah ke banner ini; tombol header "Pesan Website" langsung ke `#packages`.
6. Tidak ada backend form; semua pesanan dan konsultasi masuk lewat WhatsApp.

## Gaya (CSS)

- **`src/styles/global.css`** hanya berisi:
  - **Design token** (CSS variables):
    - warna: `--ink`, `--ivory`, `--paper`, `--blue`, `--blue-hover`, `--blue-deep`, `--blue-soft`, `--muted`, `--line`;
    - font: `--font-sans`, `--font-serif`, `--font-display`;
    - tinggi header: `--header-height` (74 px, atau 66 px di ≤ 800 px).
  - Gaya dasar elemen (`body`, `a`, `button`, …).
  - Utilitas yang dipakai lintas komponen: `.section-pad`, `.field-row`, `.scroll-reveal`.
- **Semua gaya lainnya ada di `<style>` komponen** dan di-scope otomatis oleh Astro. Gaya sebuah komponen tidak bocor ke komponen lain.
- Urutan dalam setiap blok `<style>`: aturan dasar → `@keyframes` → `@media (max-width: 1000px)` → `800px` → `560px` → `prefers-reduced-motion`.
- Breakpoint: 1000px, 800px, 560px.
- Header situs `position: fixed`, jadi halaman selain home memberi jarak atas `calc(var(--header-height) + …)`.

## Fitur yang bisa dinyalakan atau dimatikan

| Flag | Lokasi | Fungsi |
|---|---|---|
| `showPartners` | `src/components/home/HomePage.astro` | Section "mitra" dan link menu "Mitra". Saat ini `false` karena belum ada logo klien asli |
| `showTestimonials` | `src/components/home/HomePage.astro` | Section testimoni (setelah Cara Kerja). Saat ini `false` karena belum ada klien; isi `testimonials` di `content.ts` masih contoh. Saat dinyalakan, samakan dulu headingnya dengan `SectionIntro layout="split"` |
| `satamu.promoted` | `src/config/site.ts` | Tombol dan balon Satamu di atas tombol WhatsApp. Saat ini `false` karena website Satamu ditutup selama pengembangan |
| `previewSize` | `src/components/home/TemplatesSection.astro` | Jumlah template per tab di home (6) |
| `CATALOG_PAGE_SIZE` | `src/data/templates.ts` | Jumlah template per halaman katalog (12) |

## Utang teknis yang diketahui

- `site.social` baru berisi Instagram. Tambahkan jaringan lain setelah akunnya ada.
- Sinkronisasi katalog lintas repo memakai write deploy key khusus Webworks; rotasi dan pencabutannya masih merupakan proses manual.
- Tes otomatis mencakup aturan harga dan pipeline template, sedangkan regresi tampilan tetap diperiksa dengan screenshot.

## Kebutuhan produk yang belum dikerjakan

Sisa dari dokumen kebutuhan awal (PRD landing page, ada di riwayat git):

- Halaman 404 dan Kebijakan Privasi.
- Analytics untuk event konversi: klik WhatsApp, klik CTA paket, dan pesanan paket terkirim.
- Konten asli: testimoni klien (section disembunyikan, `showTestimonials`) dan logo mitra (section disembunyikan, `showPartners`).
- Target kualitas: skor Lighthouse ≥ 90 (Performance, Accessibility, Best Practices, SEO), aksesibilitas WCAG 2.2 AA, dan target sentuh sekitar 44×44 px.
