# CREG Gallery

Galeri seni responsif berbasis HTML, CSS, dan JavaScript murni. Situs memuat 12 entri koleksi dari `data/karya.json`; seluruh gambar saat ini menggunakan placeholder lokal.

## Menjalankan secara lokal

### Cara tercepat di Windows

1. Klik dua kali [jalankan.bat](</C:/Users/DELL/Downloads/creg percobaan/jalankan.bat>) atau jalankan `powershell -ExecutionPolicy Bypass -File serve.ps1`.
2. Biarkan jendela hitam tetap terbuka.
3. Situs otomatis terbuka di `http://localhost:5500/index.html`.

Untuk menghentikan server, tutup jendela tersebut.

Jika browser masih menampilkan `ERR_CONNECTION_REFUSED`, pastikan jendela server masih terbuka dan gunakan ulang alamat `http://localhost:5500/index.html`. Jangan membuka alamat `localhost` sebelum server dijalankan.

1. Buka folder proyek di Visual Studio Code.
2. Pasang ekstensi **Live Server** bila belum tersedia.
3. Klik kanan `index.html`, lalu pilih **Open with Live Server**.
4. Buka alamat lokal yang ditampilkan ekstensi.

Jangan membuka `index.html` langsung dengan `file://`: browser membatasi `fetch()` untuk membaca `data/karya.json` dari file lokal. Gunakan server lokal.

## Fitur aksesibilitas

Buka **Pengaturan aksesibilitas** di navigasi untuk memperbesar atau mengecilkan teks, mengaktifkan kontras tinggi, dan mengurangi animasi. Pilihan disimpan di browser yang digunakan. Situs juga menyediakan tautan lewati ke konten dan mendukung navigasi keyboard; pengurangan gerakan mengikuti preferensi sistem jika belum diubah.

## Mengganti dan menambah karya

- Ganti `assets/img/placeholder-artwork.svg` dengan reproduksi karya yang telah Anda pastikan boleh digunakan.
- Ubah nilai `gambar` dalam `data/karya.json` ke path lokal gambar yang baru. Gunakan nama file deskriptif dan gambar WebP/JPG dengan lebar maksimal 1200 piksel.
- Untuk menambah karya, tambahkan objek baru di dalam array JSON dengan `id` unik serta field `judul`, `seniman`, `tahun`, `medium`, `dimensi`, `deskripsi`, `kategori`, `gambar`, `sumber`, dan `lisensi`.
- Tambahkan alamat sumber resmi di `SOURCE_LINKS` pada `js/app.js` jika memakai institusi baru.
- Pastikan sumber menyatakan reproduksi yang dipilih berlisensi CC0/Open Access. Status domain publik karya tidak otomatis berlaku pada foto reproduksinya.

## Publikasi gratis

### GitHub Pages

1. Buat repository GitHub baru dan unggah seluruh isi folder proyek.
2. Di repository, buka **Settings → Pages**.
3. Pada **Build and deployment**, pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu simpan.
4. Setelah proses deploy selesai, situs tersedia pada alamat Pages repository. Sesuaikan URL canonical dan ganti host contoh `creg-gallery.example` di `sitemap.xml` dengan alamat publik sebelum mengirimkan situs ke mesin pencari.

### Netlify

1. Masuk ke Netlify dan pilih **Add new site → Deploy manually**.
2. Seret folder proyek ke area deploy, atau hubungkan repository GitHub.
3. Tidak perlu build command; folder publikasi adalah root proyek.
4. Setelah deploy, periksa seluruh halaman dan media, lalu sesuaikan URL canonical dan ganti host contoh `creg-gallery.example` di `sitemap.xml` dengan domain Netlify atau domain pilihan.

Situs ini tidak memakai API eksternal. Tautan halaman koleksi museum hanya digunakan sebagai kredit sumber. Ganti host contoh `creg-gallery.example` pada `robots.txt` dan `sitemap.xml` setelah situs memiliki domain publik.
