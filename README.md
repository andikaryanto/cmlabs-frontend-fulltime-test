# Website Crawler

Aplikasi Express sederhana untuk crawling website dan menyimpan hasil render ke file HTML. Crawler memakai Puppeteer, sehingga bisa mengambil konten dari website static, SSR, SPA, maupun PWA selama halaman dapat dirender oleh browser.

## Prasyarat

- Node.js 18 atau lebih baru.
- npm.
- Koneksi internet saat install dependency dan saat menjalankan crawl.

## Install

```bash
npm install
```

## Menjalankan Aplikasi

```bash
npm start
```

Secara default aplikasi berjalan di:

```text
http://localhost:3100
```

Untuk memakai port lain:

```bash
PORT=3000 npm start
```

Di PowerShell Windows:

```powershell
$env:PORT='3000'
npm start
```

## Cara Pakai

1. Buka aplikasi di browser.
2. Pilih salah satu target website:
   - `cmlabs.co`
   - `sequence.day`
   - `Website bebas`
3. Jika memilih `Website bebas`, masukkan URL website manual.
4. Klik tombol `Crawl Website`.
5. Setelah selesai, aplikasi menampilkan status sukses dan link untuk membuka file HTML hasil crawl.

## Output

Hasil crawl disimpan ke folder:

```text
crawled/
```

Contoh file:

```text
crawled/cmlabs-2026-04-23T06-43-09-183Z.html
crawled/sequence-2026-04-23T06-43-47-738Z.html
crawled/example.com-2026-04-23T06-45-44-620Z.html
```

File HTML ini juga bisa diakses dari aplikasi melalui path `/crawled/<nama-file>`.

## Cara Kerja Crawler

Crawler membuka URL menggunakan browser headless Puppeteer, menunggu network idle, melakukan scroll untuk memicu lazy loading, lalu menyimpan DOM hasil render dengan `page.content()`.

Pendekatan ini membuat crawler bisa menangani:

- Website static.
- SSR.
- SPA.
- PWA.

Crawler tidak perlu mendeteksi tipe website terlebih dahulu, karena tujuan utamanya adalah mengambil konten final yang terlihat setelah halaman dirender browser.
