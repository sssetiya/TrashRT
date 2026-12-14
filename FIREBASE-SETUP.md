# Panduan Firebase — Kas RT v3

Aplikasi ini memakai **Firebase Authentication (Email/Password)** dan **Realtime Database**
untuk sinkronisasi real-time, penyimpanan offline, profil warga, dan log aktivitas.

## 1. Aktifkan login

Di Firebase Console proyek **trashrt**:

1. **Authentication → Sign-in method → Email/Password → Enable**.
2. Pastikan akun admin sudah ada: `admin@kasrt.local` dengan password yang hanya
   diketahui pengurus. Login di aplikasi cukup memakai username **admin**.
   Password admin sengaja tidak ditulis di file mana pun dalam proyek ini.

## 2. Pasang aturan database

Buka **Realtime Database → Rules**, lalu tempel isi `database.rules.json`
dan klik **Publish**. Aturan ini:

- Membaca data kas hanya untuk pengguna yang sudah login.
- Mengizinkan warga yang sudah login menulis data kas. Ini diperlukan agar
  pendaftaran mandiri bisa langsung menambahkan rumah ke daftar warga tanpa admin.
- Mengizinkan pendaftaran warga membuat profilnya sendiri (sekali).
- Membuka `kasrt/lookup` untuk publik supaya login bisa mencari email akun dari no rumah.
- Mengizinkan siapa pun mengirim **permintaan lupa password** ke `kasrt/resetRequests`.
- Membuat log aktivitas **append-only** (entri lama tidak bisa ditimpa/dihapus).

> Tanpa langkah ini database masih memakai mode uji (siapa pun bisa menulis).
> Aturan yang lebih ketat (admin-only untuk `kasrt/db`) akan memblokir pendaftaran mandiri.

## 3. Struktur data

| Path | Isi |
| --- | --- |
| `kasrt/db` | Data utama: warga, transaksi, riwayat, bulan aktif |
| `kasrt/lookup/{no}` | Peta no rumah → `uid`, `email`, `nama`, `wargaId` untuk login |
| `kasrt/users/{uid}` | Profil: `role`, `nama`, `no`, `blok`, `wargaId`, `email`, `pass` |
| `kasrt/resetRequests` | Permintaan lupa password dari warga |
| `kasrt/audit` | Log aktivitas admin (append-only) |
| `kasrt/registry` | Data lama; tidak dipakai lagi untuk validasi pendaftaran |

## 4. Login, pendaftaran, dan lupa password

- **Admin**: tab Admin → username `admin` → password admin yang dipegang pengurus.
- **Warga**: tab Warga → *Belum punya akun? Daftar rumah* → isi nama, blok (opsional),
  no rumah, dan password **6 angka pilihan sendiri**. Setelah daftar, rumah langsung
  masuk ke daftar warga dan warga langsung masuk.
- **Login warga**: no rumah + password 6 angka. Nama akun tidak harus sama dengan
  nama di data RT (misalnya tidak perlu menulis "Bpk").
- **Lupa password**: warga mengirim permintaan dari halaman login. Admin membuka
  menu (tombol hamburger kanan atas) → **Akun warga** → **Reset** pada permintaan,
  lalu menyimpan password sementara 6 angka. Warga masuk memakai password tersebut.

Akun warga dibuat di Firebase Auth dengan email acak `warga<no>-<token>@kasrt.local`
dan dipetakan lewat `kasrt/lookup`. Admin dapat mengubah nama dan password warga,
atau menghapus akun beserta data warga aktifnya, dari menu **Akun warga**.
Perubahan password memakai instance Firebase kedua: admin login sebentar sebagai
warga memakai password tersimpan, mengganti password, lalu keluar lagi. Penghapusan
akun juga memakai instance kedua itu untuk menghapus akun Firebase Auth warga.

## 5. Sinkronisasi antar perangkat

- Setiap simpan admin langsung dikirim ke `kasrt/db` (tanpa jeda debounce) dan
  diterima perangkat lain lewat listener real-time.
- Urutan perubahan memakai `revAt` dari jam server Firebase, bukan jam HP/laptop.
  Jam perangkat yang berbeda tidak lagi membuat perubahan diabaikan.
- `writeId` menandai tulisan perangkat sendiri agar tidak ditampilkan ulang.
- Saat aplikasi dibuka kembali, jaringan tersambung, atau tab kembali aktif,
  perubahan yang tertunda langsung dikirim dan data terbaru diambil ulang.

## 6. Catatan keamanan

- Password admin **tidak** disimpan di file klien.
- Password warga 6 angka disimpan di profil `kasrt/users/{uid}/pass` agar admin bisa
  mereset tanpa email. Lindungi akses ke Firebase Console; siapa pun yang bisa membaca
  `kasrt/users` dapat melihat password warga.
- Warga yang sudah login secara teknis dapat membaca seluruh data kas dan menulis
  `kasrt/db` (batasan RTDB untuk pendaftaran mandiri). Antarmuka hanya menampilkan
  rumahnya sendiri dan menolak aksi admin.
- Ganti password admin secara berkala lewat Firebase Authentication.
- Cadangan data sebelum reset ada di `backup-kasrt-2026-12-11.json`.
