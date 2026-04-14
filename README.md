# Aplikasi Cuti Karyawan PT Polymarkplus

Aplikasi sederhana untuk mengelola cuti karyawan dengan dashboard laporan, daftar permintaan cuti, dan form pengajuan.

## Fitur
- Ringkasan jumlah karyawan dan permintaan cuti
- Tampilan permintaan cuti terbaru
- Form pengajuan cuti baru
- Database SQLite untuk menyimpan data karyawan dan cuti

## Instalasi
1. Buka terminal di folder `pt-polymarkplus-cuti`
2. Jalankan `npm install`
3. Jalankan `npm start`
4. Buka `http://localhost:3000` di browser

## Struktur
- `server.js` - server Express API
- `db.js` - konfigurasi SQLite dan data awal
- `public/` - tampilan dashboard
- `data/leave.db` - database SQLite (dibuat otomatis saat dijalankan)

## Catatan
Aplikasi ini dapat dikembangkan lebih lanjut dengan autentikasi, manajemen persetujuan cuti, dan pelaporan lebih detail.
