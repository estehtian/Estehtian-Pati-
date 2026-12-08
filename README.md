# Creator Index

Situs HTML statis berbahasa Indonesia dengan papan peringkat kreator TikTok demo dan Affiliate Studio AI, dalam tampilan futuristik/sinematik.

## Menjalankan

- Buka `index.html` di browser, atau jalankan server statis dari root repository, misalnya `python -m http.server 8000`, lalu kunjungi `http://localhost:8000`.
- GitHub Pages: pilih branch `main` dan folder root melalui **Settings → Pages**.

## Fitur

- Peringkat kreator demo dapat diurutkan dan dicari; dukungan serta kreator baru disimpan di localStorage browser.
- Affiliate Studio mencakup preset produk, brief, generator ide/script/caption berbasis Gemini, salin/unduh hasil, dan riwayat lokal.
- Gemini API key disimpan di browser dan panggilan dilakukan langsung dari browser. Jangan gunakan perangkat bersama. Untuk situs publik, lebih aman menggunakan backend/proxy yang menjaga API key.
- Creator Index menggunakan data contoh, bukan data atau metrik TikTok aktual. Interaksi direktori bersifat lokal dan tidak dibagikan kepada pengunjung lain.
- Isi brief dikirim ke Google Gemini ketika generator dijalankan. Tinjau semua output AI dan pastikan fakta produk, hak audio, disclosure, dan aturan platform sebelum publikasi.

## Struktur utama

- `index.html` — halaman utama dan kedua pengalaman.
- `publik/css/main.css` — gaya papan peringkat.
- `publik/css/studio.css` — gaya Affiliate Studio.
- `publik/js/main.js` — interaksi direktori kreator.
- `publik/js/studio.js` — interaksi generator konten Gemini.

Folder `src/` dan `publik/index.php` merupakan rancangan backend PHP lama; halaman utama kini HTML statis dan tidak bergantung pada folder tersebut.
