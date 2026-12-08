# Creator Index

Direktori peringkat kreator TikTok dengan antarmuka berbahasa Indonesia dan nuansa futuristik/sinematik. Halaman utama sekarang berupa HTML statis yang dapat dibuka langsung atau dipublikasikan melalui GitHub Pages.

## Menjalankan

- Buka `index.html` di browser, atau jalankan server statis sederhana dari root repository, misalnya `python -m http.server 8000`, lalu kunjungi `http://localhost:8000`.
- Untuk GitHub Pages, pilih branch `main` dan folder root pada pengaturan **Settings → Pages**.

## Fitur demo

- Peringkat dapat diurutkan berdasarkan dukungan, produktivitas, atau jangkauan.
- Pencarian kreator dan layout responsif.
- Tombol dukungan, data kreator contoh, dan formulir demo menggunakan `localStorage` browser.
- Semua angka kreator adalah data contoh, bukan metrik TikTok aktual. Interaksi lokal tidak mengirim data ke server.

## Catatan struktur

`index.html` adalah entry point HTML statis; aset tampilannya ada di `publik/css/main.css` dan `publik/js/main.js`. Folder `src/` dan `publik/index.php` merupakan rancangan backend PHP lama dan tidak diperlukan untuk menjalankan versi HTML statis. Fitur autentikasi, database, submit server, dan vote lintas pengguna memerlukan backend yang dikonfigurasi; fitur tersebut tidak disediakan oleh halaman demo ini.
