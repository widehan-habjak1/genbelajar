# GenBelajar v3: panduan rombak desain

Dokumen ini untuk Claude Code. Tujuannya mengganti tampilan kode GenBelajar yang sudah ada menjadi desain v3 "Jalur Belajar" di Figma. Logika, data, dan routing yang sudah jalan dipertahankan.

## Aturan kerja

1. Baca kode yang ada dulu. Laporkan stack, struktur folder, halaman yang sudah jadi, dan apa yang bisa dipakai ulang. Jangan mengubah apa pun sebelum Halim setuju.
2. Kerjakan di branch baru `redesign-v3`. Jangan sentuh `main`.
3. Satu langkah per giliran. Setelah tiap langkah, berhenti dan tunggu "ok", "lanjut", "됐어", atau "다음".
4. Pakai stack yang sudah ada. Jangan ganti framework atau tambah library tanpa bertanya.
5. Ganti tampilan, bukan logika. Kalau logika harus berubah, jelaskan alasannya dulu.
6. Ambil ukuran dan jarak dari Figma, jangan menebak dari screenshot.
7. Semua data contoh (nama tutor, nilai, materi, tanggal) ditaruh di satu file data terpisah, jangan ditulis langsung di komponen.
8. Jangan simpan API key di kode frontend.

## Figma

File key: `5z3i7e6Dgc7RRxjOXW6fot`
Halaman: `GenBelajar v3 — Jalur Belajar`
Pola link: `https://www.figma.com/design/5z3i7e6Dgc7RRxjOXW6fot/GenBelajar-Design?node-id=119-381` (ganti `:` pada node ID dengan `-`)

| Layar | Node ID | Tahap |
|---|---|---|
| Dashboard | `119:381` | MVP |
| Mata Pelajaran | `120:257` | MVP |
| Detail Mapel | `120:477` | MVP |
| Ujian & Tugas | `120:669` | MVP |
| Detail Tugas | `120:803` | MVP |
| Jui AI | `120:1550` | MVP |
| Panel global | `121:540` | MVP: Jui melayang, Teams, eLecta. Sisanya nanti |
| Apotik Belajar | `120:1013` | Nanti |
| Catatan Mapel | `120:1183` | Nanti |
| Akun Siswa | `120:1409` | Nanti |
| Dashboard dark mode | `121:541` | Nanti, tapi token disiapkan dari awal |
| Motion map | `121:968` | Acuan motion |
| Prototype: dibuka, Jui terbuka, Jui ditutup | `126:335`, `126:728`, `126:1145` | Acuan motion |

Komponen Figma: Top Nav `117:217`, Button `117:224`, Jui Floating `117:225`.

Menu yang halamannya belum dibuat tetap tampil, tapi mengarah ke halaman "Segera hadir".

## Token

```css
:root {
  --brand-navy: #0e294f;
  --brand-blue: #1f7ac7;
  --brand-yellow: #ffc21b;
  --brand-yellow-soft: #fff5d6;
  --surface-page: #f5f7fa;
  --surface-card: #ffffff;
  --surface-band: #ffc21b;
  --border-default: #e3e8ed;
  --text-primary: #0e294f;
  --text-secondary: #6b7686;
  --text-inverse: #ffffff;
  --text-on-band: #0e294f;
  --action-primary: #0e294f;
  --action-on-primary: #ffffff;
  --status-blue-soft: #e3f0fc;
  --status-green: #1fa66b;
  --status-green-soft: #e4f4ed;
  --status-orange: #f07a1a;
  --status-orange-soft: #fff1e6;
  --status-purple: #7a61d4;
  --status-purple-soft: #efecfa;
}

[data-theme="dark"] {
  --brand-navy: #1d3b6e;
  --brand-blue: #6fb4ee;
  --brand-yellow: #ffc21b;
  --brand-yellow-soft: #3a3115;
  --surface-page: #0a1526;
  --surface-card: #12203a;
  --surface-band: #12284d;
  --border-default: #263756;
  --text-primary: #eef3fa;
  --text-secondary: #9fb0c8;
  --text-inverse: #ffffff;
  --text-on-band: #ffffff;
  --action-primary: #ffc21b;
  --action-on-primary: #0e294f;
  --status-blue-soft: #16304f;
  --status-green: #4cc38f;
  --status-green-soft: #143a30;
  --status-orange: #ff9d52;
  --status-orange-soft: #3d2a1c;
  --status-purple: #a994f2;
  --status-purple-soft: #2a2650;
}
```

Komponen selalu memakai token, bukan hex langsung. Teks di atas `--brand-yellow` selalu `--brand-navy`.

**Font**
- Judul dan angka besar: Plus Jakarta Sans 800, letter-spacing -0.02em untuk ukuran di atas 22px
- Teks isi: Inter 400, 500, 600
- Ikon: Material Icons Round

**Ukuran di desktop 1600px**
- Padding halaman 48px, jarak antar kartu 24px
- Kartu: radius 24px, padding 24px, tanpa border
- Tombol dan pil: radius penuh, padding 11px 18px, teks 14px semi bold
- Judul Dashboard 48px, judul halaman lain 44px, judul kartu 20px
- Isi halaman naik 72px menimpa pita kuning

**Responsif** (belum ada di Figma, ini usulan awal)
- Di bawah 1200px: kolom kanan turun ke bawah
- Di bawah 768px: satu kolom, padding 16px, menu atas jadi menu bawah berisi 4 halaman MVP
- Di mobile, jalur belajar jadi vertikal

## Komponen bersama

- `TopNav`: menu aktif, link eLecta dan Teams (tab baru), cari, notifikasi, avatar
- `PageShell`: pita kuning, judul, isi halaman, tombol Jui
- `Card`, `SectionHeader`, `Button` (primary, secondary, kuning), `StatusTag`, `ProgressBar`, `ListRow`
- `JuiFloating`: tombol yang membesar jadi panel obrolan
- `LearningPath`: jalur materi berbasis SVG
- `HeroStats`: cincin progres, batang 7 hari, streak

`LearningPath` menerima daftar materi berisi judul dan status (`done`, `current`, `next`, `quiz`). Jumlah titik mengikuti data, jangan dikunci di 8.

## Motion

Prinsip: animasikan `transform` dan `opacity`. Garis jalur dan cincin memakai `stroke-dashoffset` pada SVG. Mulai dari CSS dulu. Tambah library hanya kalau CSS tidak cukup, dan tanya dulu.

**Saat Dashboard dibuka**

| Bagian | Gerakan | Mulai | Durasi | Easing |
|---|---|---|---|---|
| Cincin progres | Garis tergambar 0 ke nilai | 100 ms | 600 ms | ease-out |
| Batang 7 hari | `scaleY` 0 ke 1 dari bawah, jeda 50 ms per batang | 150 ms | 350 ms | ease-out |
| Ikon streak | `scale` 0.7 ke 1 | 300 ms | 400 ms | ease-out-back |
| Titik streak | `opacity` 0.22 ke 1, jeda 100 ms per titik | 400 ms | 150 ms | ease-out |
| Garis jalur | Tergambar dari titik 1 ke titik aktif | 500 ms | 900 ms | linear |
| Titik jalur | `scale` 0.5 ke 1 dan fade, saat garis lewat | ikut garis | 250 ms | ease-out-back |
| Tombol Lanjut belajar | Naik 12px dan fade | 1550 ms | 300 ms | ease-out |

**Interaksi**
- Tombol Jui membesar jadi panel: 300 ms, ease-out. Tombol X mengecilkannya kembali.
- Pil menu aktif meluncur: 250 ms
- Bar progres terisi saat scroll-in: 500 ms
- Bab di Detail Mapel membuka: 250 ms

Motion halaman lain ada di motion map Figma (`121:968`).

Kalau `prefers-reduced-motion: reduce` aktif, semua gerakan diganti fade 100 ms dan tidak ada yang berulang.

## Urutan kerja

- [x] 0. Audit kode lama, buat branch `redesign-v3`
- [x] 1. Token warna, font, dan gaya dasar
- [ ] 2. `TopNav` dan `PageShell`
- [ ] 3. Hero Dashboard dan `HeroStats`, statis dulu
- [ ] 4. Kartu chat Jui dan briefing, tampilan saja
- [ ] 5. `LearningPath`, statis dulu
- [ ] 6. Sisa kartu Dashboard
- [ ] 7. Motion Dashboard
- [ ] 8. `JuiFloating`
- [ ] 9. Mata Pelajaran dan Detail Mapel
- [ ] 10. Ujian & Tugas dan Detail Tugas
- [ ] 11. Halaman Jui

Integrasi API Teams, API eLecta, dan AI sungguhan untuk Jui tidak termasuk rombakan ini.

## Selesai kalau

- Tampilan desktop cocok dengan Figma
- Tidak ada error di console
- Fitur lama yang sudah jalan tetap jalan
- Bisa dipakai dengan keyboard dan fokusnya terlihat
- Aman di mobile, tablet, dan desktop
- Reduced motion berfungsi
