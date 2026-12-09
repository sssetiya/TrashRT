# Panduan Firebase — Kas RT v3

Aplikasi ini memakai **Firebase Authentication (Email/Password)** dan **Realtime Database**
untuk sinkronisasi real-time, penyimpanan offline, profil warga, dan log aktivitas.

## 1. Aktifkan login

Di Firebase Console proyek **trashrt**:

1. **Authentication → Sign-in method → Email/Password → Enable**.
2. Pastikan akun admin sudah ada: `admin@kasrt.local` (password `AdminRT0304`).
   Login di aplikasi cukup memakai username **admin**.

## 2. Pasang aturan database

Buka **Realtime Database → Rules**, lalu tempel isi `database.rules.json`
dan klik **Publish**. Aturan ini:

- Membaca data kas hanya untuk pengguna yang sudah login.
- Menulis data kas hanya untuk admin (UID admin di-hardcode).
- Mengizinkan pendaftaran warga membuat profilnya sendiri (sekali).
- Membuat log aktivitas **append-only** (entri lama tidak bisa ditimpa/dihapus).
- Membuka `kasrt/registry` untuk publik agar warga bisa mendaftar sebelum login.

> Tanpa langkah ini database masih memakai mode uji (siapa pun bisa menulis).

## 3. Struktur data

| Path | Isi |
| --- | --- |
| `kasrt/db` | Data utama: warga, transaksi, riwayat, bulan aktif |
| `kasrt/registry` | Daftar nama + no rumah untuk validasi pendaftaran |
| `kasrt/users/{uid}` | Profil: `role`, `nama`, `no`, `wargaId` |
| `kasrt/audit` | Log aktivitas admin (append-only) |

## 4. Login & pendaftaran

- **Admin**: tab Admin → username `admin` → password `AdminRT0304`.
- **Warga**: tab Warga → *Belum punya akun? Daftar rumah* → isi nama sesuai data RT,
  no rumah, dan password. Password memakai **no rumah yang dipadkan jadi 6 digit**
  (rumah 7 → `000007`). Nama harus sama dengan data RT; no rumah harus ada di registry.

Akun warga dibuat otomatis di Firebase Auth dengan email `warga<no>@kasrt.local`.
Warga hanya bisa melihat dan mengekspor riwayat rumahnya sendiri.

## 5. Catatan keamanan

- Password admin **tidak** disimpan di file klien.
- Warga yang sudah login secara teknis dapat membaca seluruh data kas (batasan RTDB),
  tetapi antarmuka hanya menampilkan rumahnya sendiri dan menolak semua aksi tulis.
- Ganti password admin secara berkala lewat Firebase Authentication.
