# Estehtian Pati — Creator Index

Aplikasi ini saat ini memiliki dua bagian yang berbeda:

1. **Frontend statis** di `index.html`, dipublikasikan melalui GitHub Pages.
2. **Backend PHP eksperimental** di `publik/index.php` dan `src/`, yang harus dijalankan pada hosting PHP + MySQL tersendiri.

GitHub Pages hanya menyajikan file statis. GitHub Pages tidak menjalankan PHP, tidak menyediakan database MySQL, dan tidak dapat menjadi backend untuk login atau penyimpanan data bersama.

## Menjalankan frontend

Buka `index.html` di browser atau jalankan server statis lokal:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

Untuk GitHub Pages, pilih branch `main` dan folder root di **Settings → Pages**.

## Fitur frontend yang tersedia

- Papan peringkat kreator dengan data contoh.
- Pencarian dan pengurutan direktori.
- Penambahan kreator dan dukungan komunitas yang disimpan di localStorage browser.
- Affiliate Studio: preset produk, generator ide/script/caption berbasis Gemini, salin/unduh hasil, dan riwayat lokal.

**Penting:** data kreator bukan data TikTok aktual. Data localStorage hanya tersedia di browser/perangkat yang menyimpannya dan tidak dibagikan ke pengunjung lain.

## Gemini API dan keamanan

Versi frontend saat ini meminta API key Gemini melalui antarmuka browser dan menyimpannya sementara di sessionStorage (selama sesi tab). Key tetap dapat dibaca oleh JavaScript dan terlihat pada permintaan jaringan browser. Ini hanya layak untuk penggunaan pribadi/eksperimen pada perangkat tepercaya. Pengunjung dapat memeriksa kode browser dan permintaan jaringan. Jangan memasukkan key yang memiliki akses atau anggaran sensitif pada situs publik.

Untuk produksi, pindahkan pemanggilan Gemini ke endpoint backend. Simpan key sebagai secret di hosting server, tambahkan autentikasi, pembatasan penggunaan, validasi input, dan pencatatan biaya. Jangan menaruh API key di HTML, JavaScript, atau repository.

## Menjalankan backend PHP (eksperimental)

Backend membutuhkan:

- PHP 8.1 atau lebih baru.
- Ekstensi PDO dan PDO MySQL.
- MySQL 8.0+.
- Document root hosting diarahkan ke folder `publik/`.

Atur environment variables di panel hosting:

- `DB_HOST`
- `DB_PORT` (opsional, default 3306)
- `DB_NAME`
- `DB_USER`
- `DB_PASS`
- `APP_BASE_URL` (URL publik backend, tanpa garis miring di akhir; kosongkan jika backend berada di root domain)

Buat database kosong, lalu jalankan `sql/schema.sql` pada database tersebut. Jangan commit kredensial database ke repository.

Backend PHP dan frontend GitHub Pages **belum terintegrasi** hanya dengan konfigurasi ini. Integrasi API, CORS, autentikasi lintas-origin, deployment PHP, dan pengujian database masih diperlukan sebelum produksi.

## Struktur utama

- `index.html` — frontend statis.
- `publik/css/` dan `publik/js/` — aset frontend.
- `publik/index.php` — router backend PHP.
- `src/` — konfigurasi, autentikasi, controller, model, dan view PHP.
- `sql/schema.sql` — skema database backend.
- `Peringkat-Kreator-Tiktok-main.zip` — arsip sumber yang disimpan di repository; belum menjadi bagian runtime otomatis.

## Status

Proyek ini masih berupa prototipe. Jangan mengiklankan data peringkat sebagai metrik TikTok aktual atau menyatakan login, database, sinkronisasi kreator, dan otomatisasi TikTok aktif sebelum integrasi serta pengujian produksi selesai.


## Deployment ke Google Cloud Run

Paket container dan panduan deployment tersedia di [`DEPLOYMENT_PACKAGE.md`](DEPLOYMENT_PACKAGE.md) dan [`CLOUD_RUN_DEPLOY.md`](CLOUD_RUN_DEPLOY.md). Dockerfile menjalankan backend PHP pada port 8080. Deployment tetap memerlukan konfigurasi layanan Google Cloud, secret, dan database MySQL yang benar; deployment container belum membuktikan semua fitur aplikasi berjalan.
