# TOKOME v12 - Pembayaran iPaymu (API v2)

## Langkah Pengaturan iPaymu
1. **Daftar akun Sandbox & Production iPaymu**:
   - Untuk uji coba (tanpa verifikasi akun & tanpa daftar IP/domain), daftar di `https://sandbox.ipaymu.com/`.
   - Untuk transaksi asli, daftar akun di `https://my.ipaymu.com/`.
2. **Ambil Nomor VA dan API Key**:
   - Masuk ke dashboard iPaymu -> menu **Integrasi** (atau **Pengaturan -> API Key**).
   - Salin **Nomor VA** dan **API Key** sesuai mode yang dipakai (kredensial Sandbox dan Production berbeda).
3. **Upload file website**:
   - Upload seluruh isi zip ke `public_html` (butuh PHP 7.4+ atau 8.1+ dengan ekstensi `cURL` dan HTTPS aktif).
4. **Buat file konfigurasi di luar `public_html`**:
   - Salin `api/config.example.php` ke **SATU TINGKAT DI ATAS** `public_html` dengan nama `tokome_config.php`.
   - Isi `va`, `api_key`, dan `site_url` (contoh: `https://domainanda.com`), biarkan `'production' => false` dulu untuk uji Sandbox.
5. **Atur URL Callback di dashboard iPaymu**:
   - Di Pengaturan Integrasi Sandbox (dan nanti di Production), isi **Callback / Notify URL** dengan:
     `https://domainanda.com/api/notification.php`
   - Endpoint mendukung format default iPaymu (`application/x-www-form-urlencoded`) maupun `application/json`, dan memverifikasi header `X-Signature` (HMAC-SHA256 menggunakan Nomor VA sebagai secret key).
6. **Uji di Sandbox lalu pindah ke Production**:
   - Lakukan transaksi uji coba di Sandbox sampai status pesanan berubah menjadi `paid`.
   - **Persyaratan resmi Production iPaymu**: sebelum live, pastikan server hosting memakai **IP Statis** yang didaftarkan di **Manajemen IP** iPaymu, serta daftarkan domain website di `https://my.ipaymu.com/domain` (verifikasi domain maksimal 2 hari kerja).
   - Setelah disetujui, ubah `'production' => true` di `tokome_config.php` dan ganti `va` serta `api_key` ke kredensial Production.

## Catatan Penting
- Pesanan tersimpan di folder `tokome_orders` (satu tingkat di atas `public_html`). Status `paid` berarti pembayaran diterima dan produk siap dikirim.
- Sumber harga utama ada di `api/products.json`. Frontend otomatis menyinkronkan harga dan ketersediaan produk dari `api/products.json` saat halaman dibuka.
- Versi 2: kategori WiFi dan TAGIHAN dihapus. Kategori sekarang: Game Ponsel, Game PC, Voucher, Aplikasi & Streaming, Pulsa & Paket Data, E-Wallet.
- Produk baru versi 2 ditandai **Segera Hadir** karena harga jualnya belum ditetapkan. Di `api/products.json` produk itu punya `"items": {}`, sehingga tidak bisa dibayar. Untuk mulai menjual, isi nominal dan harga di `api/products.json` (nama produk harus sama dengan `assets/app.js`), ganti daftar nominal di `assets/app.js`, lalu isi SKU di `tokome_digiflazz_sku.php`.
- Pengguna dapat mengecek status pesanan kapan saja melalui tombol **Cek Pesanan** di navbar atau otomatis setelah kembali dari iPaymu (`?order_id=TKM-...`).

## Pengiriman Otomatis ke Digiflazz

Setelah iPaymu mengonfirmasi pembayaran lunas, website mengirim top up ke Digiflazz satu kali per pesanan (ref_id = kode pesanan TKM-...). Hasilnya dicatat terpisah dari status pembayaran:

| Status pengiriman (internal) | Arti | Yang dilihat pembeli di Cek Pesanan |
| --- | --- | --- |
| success | Digiflazz melaporkan Sukses | Produk Terkirim |
| pending / sending | Digiflazz masih memproses | Pembayaran Diterima · Sedang Diproses |
| manual | SKU belum dipetakan, format ID tidak cocok, atau Digiflazz belum dikonfigurasi | Pembayaran Diterima · Perlu Bantuan |
| failed | Digiflazz gagal (mis. saldo tidak cukup rc 44, SKU tidak ditemukan rc 43) | Pembayaran Diterima · Perlu Bantuan |
| unknown | Tidak ada respons pasti dari Digiflazz | Pembayaran Diterima · Perlu Bantuan |

Pembayaran tetap tercatat `paid` pada semua kasus di atas. Status pengiriman internal dan alasannya tersimpan di file pesanan pada folder `tokome_orders`, dan kejadian penting dicatat di `tokome_orders/digiflazz.log` (keduanya di luar `public_html`).

### Langkah Pengaturan Digiflazz
1. **Ambil kredensial**: di dashboard Digiflazz buka **Atur Koneksi > API**. Salin **Username**, **API Key Development** (untuk uji) dan **API Key Production** (untuk transaksi asli).
2. **Whitelist IP**: di halaman yang sama, tambahkan **IP server hosting** Anda pada whitelist IP Development dan Production. Jika IP tidak terdaftar, Digiflazz menolak dengan rc 45.
3. **Isi konfigurasi**: di `tokome_config.php` (satu tingkat di atas `public_html`), isi `digiflazz_username`, `digiflazz_api_key`, biarkan `digiflazz_testing => true` selama uji coba, dan isi `digiflazz_webhook_secret` dengan kata rahasia buatan Anda. Contoh ada di `api/config.example.php`.
4. **Isi pemetaan SKU**: salin `api/digiflazz_sku.example.php` menjadi `tokome_digiflazz_sku.php` di folder yang sama dengan `tokome_config.php`. Isi `'sku'` setiap nominal dengan **buyer_sku_code** dari daftar harga Buyer Digiflazz Anda. Nominal yang dibiarkan kosong akan diproses manual.
5. **Cek format customer_no**: kolom `'customer_no'` mengatur cara ID pembeli dikirim (`as_is`, `digits`, `id_zone_concat`, `id_zone_paren`, `id_only`). Format Mobile Legends dan game lain berbeda per produk/seller, jadi cocokkan dengan keterangan produk di Digiflazz.
6. **Webhook (opsional, disarankan)**: di **Atur Koneksi > API > Webhook**, isi URL `https://domainanda.com/api/digiflazz_webhook.php` dan isi **Secret** dengan nilai yang sama seperti `digiflazz_webhook_secret`. Webhook memperbarui pesanan yang masih Pending menjadi Sukses/Gagal. Tanpa secret, webhook ditolak. Digiflazz mengirim webhook dari IP 52.74.250.133.
7. **Uji coba**: dengan `digiflazz_testing => true`, Digiflazz hanya menerima SKU dan nomor uji dari halaman Test Case Digiflazz (misalnya buyer_sku_code `xld10`). Untuk menguji alur, isi sementara satu nominal dengan SKU uji tersebut. Setelah berhasil, kembalikan SKU asli, ganti API Key ke Production, lalu ubah `digiflazz_testing => false`.

## Login dengan Google, Profil, dan Dompet DOMPETME

Pengunjung tetap bisa membeli tanpa login (checkout tamu tidak berubah). Pengguna yang login dengan Google mendapatkan:

- **Profil Saya** (tombol nama akun di navbar): nama, email, foto profil Google, saldo DOMPETME, **Riwayat Pembelian** (kode pesanan, produk, nominal, tujuan, total, status pembayaran, status pengiriman, status refund), **Riwayat Refund**, dan **Mutasi DOMPETME**.
- **DOMPETME**: dompet internal. Jika pesanan milik pengguna login sudah dibayar tetapi produk **dipastikan gagal dikirim** oleh Digiflazz (status pengiriman `failed`), total pesanan dikembalikan ke saldo DOMPETME, satu kali per pesanan. Saldo bisa dipakai untuk membayar pesanan berikutnya bila saldo mencukupi seluruh harga.

Aturan refund DOMPETME:

| Kejadian | Hasil |
| --- | --- |
| Pesanan pengguna login, dibayar, Digiflazz melaporkan Gagal | Total pesanan masuk ke DOMPETME (sekali) |
| Status pengiriman manual, unknown, pending, atau sending | Tidak ada refund otomatis (produk mungkin masih terkirim); ditangani seperti sebelumnya |
| iPaymu melaporkan pembayaran di-refund | Dicatat di riwayat refund sebagai "Dikembalikan oleh iPaymu"; tidak ditambah ke DOMPETME karena dana kembali lewat iPaymu |
| Pesanan yang sudah direfund ke DOMPETME lalu dilaporkan Sukses oleh Digiflazz | Refund ditarik kembali bila saldo masih cukup; bila tidak, dicatat di `tokome_orders/dompetme.log` untuk diperiksa admin |
| Pesanan tamu (tanpa login) | Tidak masuk dompet mana pun; tetap ditandai Perlu Bantuan seperti sebelumnya |

Pembayaran dengan DOMPETME hanya bisa untuk seluruh harga. Jika saldo kurang, website memberi tahu dan pembeli tetap bisa membayar lewat iPaymu (tidak ada pembayaran campuran). Jika pesanan yang dibayar dengan DOMPETME gagal dikirim, saldonya dikembalikan ke DOMPETME satu kali.

Data pengguna, sesi, dan saldo disimpan di folder `tokome_users/` dan `tokome_sessions/` satu tingkat di atas `public_html`, di samping `tokome_config.php`. Jangan unggah folder ini ke `public_html`. Kejadian dompet dicatat di `tokome_orders/dompetme.log`.

### Langkah Pengaturan Login Google
1. Buka `https://console.cloud.google.com/` dan buat atau pilih sebuah project.
2. Buka **Google Auth Platform** (sebelumnya "OAuth consent screen"). Isi nama aplikasi (misalnya TOKOME), email dukungan, dan email kontak. Jika diminta memilih audience, pilih **External**, lalu publikasikan aplikasi agar semua akun Google bisa masuk.
3. Buka **Clients** (Kredensial > Buat Kredensial > ID klien OAuth), pilih jenis aplikasi **Web application**.
4. Pada **Authorized JavaScript origins**, tambahkan alamat website tanpa garis miring di akhir, misalnya `https://domainanda.com` (dan `https://www.domainanda.com` bila website juga dibuka dengan www). Tidak perlu mengisi Authorized redirect URIs untuk tombol login ini.
5. Salin **Client ID** (bentuknya seperti `...apps.googleusercontent.com`). Client ID bukan rahasia. Jangan taruh Client secret di website ini; fitur ini tidak memakainya.
6. Di `tokome_config.php` (satu tingkat di atas `public_html`), isi `'google_client_id'` dengan Client ID tersebut. Contoh ada di `api/config.example.php`.
7. Login Google membutuhkan HTTPS dan server harus bisa mengakses `https://www.googleapis.com/oauth2/v3/certs` untuk memeriksa token.

Jika `google_client_id` belum diisi, tombol Masuk menampilkan "Login Google belum diatur" dan seluruh fitur lain tetap berjalan.

### Isi Ulang Saldo DOMPETME (v15)

Pengguna yang **sudah login dengan Google** bisa menambah saldo DOMPETME sendiri:

1. Buka **Profil Saya** (tombol nama akun di navbar), lalu tekan **+ Isi Ulang Saldo**.
2. Pilih salah satu nominal tetap: Rp 10.000, Rp 20.000, Rp 50.000, Rp 100.000, Rp 200.000, atau Rp 500.000. Atau isi **Nominal lain**: minimal Rp 10.000, maksimal Rp 1.000.000, kelipatan Rp 1.000. Nominal yang tidak valid ditolak oleh server, bukan hanya oleh browser.
3. Tekan **Lanjut ke Pembayaran**. Website membuat pembayaran iPaymu (sama seperti checkout produk) dan mengarahkan pengguna ke halaman aman iPaymu.
4. **Metode pembayaran dipilih di halaman iPaymu**: Virtual Account, QRIS, e-wallet, kartu, atau metode lain, sesuai metode yang aktif di akun iPaymu Anda. Website tidak menentukan metode tertentu.
5. Setelah selesai, pengguna kembali ke website dengan alamat `?topup_id=TOP-...` dan melihat status isi ulang.

Kapan saldo bertambah:

- Saldo **hanya bertambah** setelah iPaymu mengirim notifikasi (callback) ke `api/notification.php` yang **tanda tangannya sah**, statusnya **lunas** (berhasil), dan **nominal yang dibayar sama** dengan nominal isi ulang.
- Kembali ke website dari halaman pembayaran **tidak** menambah saldo. Halaman status isi ulang hanya membaca status.
- Setiap isi ulang hanya dikreditkan **satu kali**, walaupun notifikasi iPaymu datang berulang.
- Notifikasi dengan tanda tangan salah, nominal yang tidak cocok, atau status menunggu/gagal/kedaluwarsa tidak menambah saldo.

Catatan lain:

- Tamu yang belum login tidak bisa mengisi ulang saldo.
- Isi ulang bukan pembelian produk: tidak dikirim ke Digiflazz dan tidak masuk **Riwayat Pembelian**. Isi ulang tercatat di **Mutasi DOMPETME** dengan status Menunggu Pembayaran, Berhasil, atau Gagal / Kedaluwarsa.
- Catatan isi ulang disimpan terenkripsi di `tokome_orders/topups/TOP-*.json` (satu tingkat di atas `public_html`).
- Tidak ada fitur penarikan saldo DOMPETME ke rekening bank.
- Saldo DOMPETME juga tetap bisa bertambah dari refund pesanan yang gagal dikirim, seperti sebelumnya.

## Perlindungan File Penting (v13)

File rahasia dan data penting **tidak disimpan di dalam folder website** dan **tidak ikut di zip**:

| File / folder | Lokasi | Isi |
| --- | --- | --- |
| `tokome_config.php` | satu tingkat di atas `public_html` | VA & API key iPaymu, kredensial Digiflazz, Client ID Google |
| `tokome_digiflazz_sku.php` | satu tingkat di atas `public_html` | pemetaan SKU Digiflazz |
| `tokome_orders/` | satu tingkat di atas `public_html` | data pesanan dan log |
| `tokome_users/` | satu tingkat di atas `public_html` | data pengguna dan saldo DOMPETME |
| `tokome_sessions/` | satu tingkat di atas `public_html` | sesi login |

Penempatan di luar `public_html` mencegah file diunduh dari web. Folder data dibuat dengan izin 0700 dan file data 0600.

### Enkripsi data tersimpan (v14)

Isi data pelanggan berikut **dienkripsi** dengan AES-256-GCM (ekstensi PHP `openssl`, harus aktif di hosting):

| Data | File | Dienkripsi? |
| --- | --- | --- |
| Pesanan (produk, ID/nomor tujuan, total, status, data pengguna) | `tokome_orders/TKM-*.json` | Ya |
| Pengguna, saldo dan mutasi DOMPETME | `tokome_users/g<...>.json` | Ya |
| Isi ulang saldo DOMPETME | `tokome_orders/topups/TOP-*.json` | Ya |
| Sesi login | `tokome_sessions/*.json` | Ya |
| Log pengiriman dan dompet | `tokome_orders/digiflazz.log`, `tokome_orders/dompetme.log` | Ya |
| Kunci publik Google (cache, bukan data pelanggan) | `tokome_users/google_certs_cache.json` | Tidak |
| Konfigurasi | `tokome_config.php`, `tokome_digiflazz_sku.php` | Tidak |

Nama file tetap berakhiran `.json`, tetapi isinya diawali `TOKOMEENC1:` dan tidak bisa dibaca sebagai teks. Website membuka dan menyimpan data ini secara otomatis; pemilik tidak perlu melakukan apa pun.

**Kunci enkripsi**: `tokome_secret.key`, satu tingkat di atas `public_html`, sejajar dengan `tokome_config.php`. Kunci dibuat otomatis oleh website saat data pertama kali disimpan, dengan izin 0600. Kunci tidak berada di folder website dan tidak ikut di zip.

**Cadangkan `tokome_secret.key`** (unduh lewat File Manager/FTP ke tempat aman, jangan taruh di `public_html` atau GitHub). Jika kunci hilang padahal sudah ada data terenkripsi, website **tidak membuat kunci baru**, agar data lama tidak tertimpa. Akibatnya pesanan, login, profil, dan saldo tidak bisa dibaca atau disimpan sampai kunci yang benar dikembalikan; kejadian ini dicatat di `tokome_crypto_error.log` (satu tingkat di atas `public_html`) dan di error log PHP. Jika kunci hilang tanpa cadangan, data terenkripsi tidak bisa dipulihkan.

Data dari versi sebelumnya yang masih berupa JSON/teks biasa tetap bisa dibaca. File tersebut ditulis ulang dalam bentuk terenkripsi saat berikutnya disimpan (misalnya saat status pesanan berubah atau pengguna login lagi). File lama yang tidak pernah berubah lagi tetap dalam bentuk lama.

`tokome_config.php` dan `tokome_digiflazz_sku.php` **tidak dienkripsi** karena keduanya adalah kode PHP yang harus dijalankan server, dan pemilik mengisinya sendiri dengan cara biasa (VA, API key, Client ID di antara tanda petik). Mengenkripsinya akan membuat pemilik tidak bisa mengisinya seperti biasa. Kedua file tetap dilindungi dari unduhan karena berada di luar `public_html` dan ditolak oleh `.htaccess`.

Batasan: enkripsi ini melindungi isi file bila file data bocor (misalnya lewat cadangan hosting atau salah unggah). Enkripsi ini tidak melindungi bila seseorang sudah bisa menjalankan kode atau membaca semua file akun hosting, karena kunci berada di server yang sama.

Sebagai lapisan tambahan, `.htaccess` di folder utama dan `api/.htaccess` menolak akses langsung ke:
- `tokome_config.php`, `tokome_digiflazz_sku.php`, dan folder `tokome_orders`, `tokome_users`, `tokome_sessions` bila tidak sengaja terunggah ke dalam `public_html`;
- file pendukung `api/lib.php`, `api/store.php`, `api/auth.php`, `api/wallet.php`, `api/digiflazz.php`, file contoh konfigurasi, dan `README.md`;
- file cadangan/arsip (`.zip`, `.sql`, `.bak`, `.log`, `.pem`, `.key`, dll.) dan semua `.json` kecuali `api/products.json`.

Pastikan kedua file `.htaccess` ikut terunggah (namanya diawali titik sehingga bisa tersembunyi). Jangan simpan salinan zip website atau cadangan database di dalam `public_html`. Jangan unggah `tokome_config.php` ke GitHub.

Jika GitHub dipakai untuk menyimpan kode, buat repository **Private** bila memungkinkan.

## Perubahan v13
- Subtitle penerbit di kartu produk, subtitle di jendela pembelian, dan deskripsi kategori tidak lagi terpotong "..." di layar HP sempit; teks turun ke baris berikutnya.
- Login Google, profil, dan status pesanan tetap bisa dibaca walaupun VA / API key iPaymu di `tokome_config.php` masih kosong atau masih placeholder. Checkout iPaymu dan notifikasi pembayaran iPaymu tetap ditolak selama konfigurasi iPaymu belum lengkap.

## Perubahan v14
- Data pesanan, pengguna/saldo DOMPETME, sesi login, dan log `digiflazz.log` / `dompetme.log` disimpan terenkripsi (AES-256-GCM). Kunci `tokome_secret.key` dibuat otomatis di luar `public_html`.
- Data lama yang masih JSON biasa tetap terbaca dan ditulis ulang terenkripsi saat disimpan berikutnya.
- Jika kunci hilang, kunci baru tidak dibuat dan data lama tidak ditimpa.
- File pesanan yang diperbarui selalu diberi izin 0600.

## Perubahan v15
- Pengguna login bisa mengisi ulang saldo DOMPETME dari Profil Saya lewat pembayaran iPaymu.
- Saldo isi ulang hanya bertambah dari notifikasi iPaymu yang sah, lunas, dan nominalnya cocok; dikreditkan satu kali.
- Isi ulang tercatat di Mutasi DOMPETME dan tidak masuk riwayat pembelian produk.

## Perubahan Versi 2 (katalog)
- Kategori WiFi & Internet Rumah (9 produk) dan TAGIHAN (PLN, PDAM, BPJS Kesehatan, BPJS Ketenagakerjaan, Gas PGN, HP Pascabayar, PBB, Multifinance) dihapus dari katalog dan dari `api/products.json`, sehingga tidak bisa di-checkout.
- Kategori Game dipisah menjadi Game Ponsel dan Game PC. Steam Wallet IDR dipindah ke kategori Voucher.
- Kategori Voucher ditambahkan.
- Semua ikon produk, judul kategori, dan tab kategori memakai logo merek asli yang disimpan lokal di `assets/logos/` (tidak ada inisial, emoji, atau ikon gambar buatan).

## Halaman Informasi & Legal (Versi 2)
- Ditambahkan 5 halaman terpisah di folder yang sama dengan `index.html`:
  - `faq.html` — Pertanyaan yang Sering Diajukan.
  - `kebijakan-refund.html` — Kebijakan Refund & Pengembalian Dana.
  - `syarat-ketentuan.html` — Syarat & Ketentuan Layanan.
  - `kebijakan-privasi.html` — Kebijakan Privasi (diperlukan untuk verifikasi Login Google dan iPaymu).
  - `kontak.html` — Halaman Kontak & Bantuan.
- Link kelima halaman ada di footer `index.html` (bagian **Informasi & Kebijakan**) dan di footer setiap halaman informasi. Tombol **Contact Us** dan **Cek Status Pesanan** di footer beranda tetap ada.
- `kontak.html` memiliki tombol **Buka Live Chat CS** (`index.html#cs`, membuka chat CS) dan **Cek Status Pesanan** (`index.html#cek-pesanan`, membuka jendela cek pesanan).
- Unggah kelima file `.html` ini bersama file lain ke `public_html`.

### Placeholder yang wajib diganti pemilik sebelum verifikasi iPaymu / Google
Teks placeholder ditandai kuning dengan tanda kurung siku `[...]`. Cari tanda `[Isi` di file berikut lalu ganti dengan data usaha yang sebenarnya:
- `kontak.html`: `[Isi Email CS, misal: cs@domainanda.com]`, `[Isi Nomor WhatsApp CS]`, `[Isi Kota/Alamat Operasional]`, `[Isi Jam Operasional, misal: 08.00–22.00 WIB]`, `[Isi Nama Usaha/Pemilik]`.
- `kebijakan-refund.html`: `[Isi Tanggal Berlaku]`, `[Isi Estimasi Penanganan, misal: 1–3 hari kerja]`.
- `syarat-ketentuan.html`: `[Isi Tanggal Berlaku]`, `[Isi Nama Usaha/Pemilik]`.
- `kebijakan-privasi.html`: `[Isi Tanggal Berlaku]`, `[Isi Nama Usaha/Pemilik]`, `[Isi kebijakan lama penyimpanan data, jika ada]`.

Setelah mengganti, pastikan tidak ada lagi teks `[Isi` di halaman-halaman tersebut.

## Asisten CS Bertahap (Versi 2)
- Chat CS di beranda ditingkatkan menjadi asisten penyelesaian bertahap, sepenuhnya di browser (tanpa layanan AI berbayar).
- Pelanggan bisa memilih tombol lanjutan di bawah balasan terakhir, memakai topik cepat, atau mengetik sendiri. Tombol **Reset Chat** di kepala jendela mengulang percakapan.
- Kode pesanan `TKM-...` dan kode isi ulang `TOP-...` yang diketik atau ditempel dicek langsung lewat `api/status.php` dan `api/topup_status.php`, lalu dijelaskan langkah berikutnya sesuai status.
- Topik yang ditangani: pesanan belum masuk, kendala pembayaran atau bayar ganda, refund dan saldo DOMPETME, salah input ID, keluhan keras, cara beli, akun Google, serta produk Segera Hadir.
- Jika belum selesai, asisten menyusun **Ringkasan Penyelesaian TOKOME** untuk Admin (kode, produk/ID atau metode bayar, kronologi, solusi yang diharapkan) dengan tombol **Salin Ringkasan** dan tautan ke `kontak.html`. Asisten tidak mencantumkan nomor telepon atau email.
