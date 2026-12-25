# Deployment

## Ringkasan

| | |
|---|---|
| Pemicu | Push ke `main`, atau tombol **Run workflow** di tab Actions (`workflow_dispatch`) |
| Workflow | `.github/workflows/deploy.yml` |
| Langkah | `npm ci` → `npm run validate` (Prettier, ESLint, Stylelint, `astro check`; gagal = tidak deploy) → `npm run build` → `rsync` isi `dist/` ke VPS lewat SSH |
| Tujuan | `sites@43.157.251.197:/`, yang di server dikunci ke `/var/www/sites/webworks` |
| Durasi | sekitar 1 menit |
| Concurrency | Grup `deploy-vps`. Deploy berjalan satu per satu, tidak dibatalkan |

`rsync --delete` membuat folder di server **sama persis** dengan `dist/`. File yang dihapus dari project juga terhapus di server. Lihat [ADR 0014](decisions/0014-static-site-on-vps.md).

## Secret GitHub

Repo → **Settings → Secrets and variables → Actions → Repository secrets**.

| Nama | Isi |
|---|---|
| `VPS_SITES_SSH_KEY` | Private key deploy khusus repo ini |

Host key VPS **dipatok di workflow** (`SHA256:aSNVMPmEQzjYpISPr2iAyZ+0EFKOOt5cRdgBP5rq8d4`), jadi koneksi ke server palsu ditolak. Kalau server dibangun ulang, ambil yang baru dengan `ssh-keyscan -t ed25519 43.157.251.197` dan perbarui baris itu.

### Membuat atau mengganti deploy key

1. Di komputer lokal: `ssh-keygen -t ed25519 -N "" -C "github-actions@prasetya-webworks" -f deploy_webworks`.
2. Di VPS (sebagai `ubuntu`), ganti baris key webworks di `/home/sites/.ssh/authorized_keys`. Awalan baris itu wajib dipertahankan, karena itulah yang mengunci key ke folder website:
   ```text
   command="/usr/bin/rrsync -wo /var/www/sites/webworks",restrict ssh-ed25519 AAAA… github-actions@prasetya-webworks
   ```
3. `gh secret set VPS_SITES_SSH_KEY < deploy_webworks`, lalu hapus kedua file key lokal.

## Server

```
/var/www/sites/webworks/   ← hasil build, diisi CI (pemilik: user sites)
/etc/nginx/sites-available/sites, /etc/nginx/snippets/static-site.conf
```

Sumber konfigurasi Nginx ada di repo platform: `deploy/vps/nginx/sites.conf` dan `static-site.conf`. Ubah di sana dulu, lalu salin ke server dan `sudo nginx -t && sudo systemctl reload nginx`. `www.` dialihkan ke domain tanpa `www`.

## Domain, DNS, dan SSL

| | |
|---|---|
| Domain utama | `prasetyawebworks.id`, dibeli di SumoPod 2026-12-25 (registrar: PT Exabytes Network Indonesia), berlaku sampai 2027-12-25 |
| Domain lama | `prasetyawebworks.web.id`, dibeli di IDwebhost (registrar: PT JC Indonesia / ResellerCamp). Tetap diperpanjang: subdomain dan link lama masih memakainya |
| Nameserver | `.id`: `terin.ns.cloudflare.com`, `ullis.ns.cloudflare.com` (panel SumoPod). `.web.id`: `aspen.ns.cloudflare.com`, `rohin.ns.cloudflare.com` (panel IDwebhost) |
| DNS zone | Cloudflare, semua A ke `43.157.251.197`, **DNS only**. `.id`: `@`, `www`, `satamu`, `platform`. `.web.id`: `@`, `www`, `satamu`, `platform` |
| SSL | Let's Encrypt lewat certbot di VPS, diperpanjang otomatis (`certbot.timer`) |
| HTTPS | HTTP dialihkan ke HTTPS oleh Nginx |

## Rollback

Website statis, jadi rollback cukup dengan men-deploy versi lama:

```sh
git revert <commit-yang-bermasalah>
git push origin main
```

Atau, untuk keadaan darurat: tab **Actions** → buka run deploy dari commit yang masih bagus → **Re-run all jobs**.

## Verifikasi setelah deploy

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://prasetyawebworks.id/
curl -s -o /dev/null -w '%{http_code}\n' https://prasetyawebworks.id/templates/
```

Cek juga tampilan di HP. Browser menyimpan cache CSS dan favicon, jadi gunakan tab incognito.
