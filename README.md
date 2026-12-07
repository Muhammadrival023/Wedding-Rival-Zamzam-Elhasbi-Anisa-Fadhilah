# Bismillah Nikah — Wedding Planner

Aplikasi wedding planner untuk **Rival & Anisa** — kelola daftar tamu (RSVP,
meja, hadiah), anggaran biaya, timeline persiapan, rundown Hari-H, rekomendasi
vendor, laporan bulanan, dan notifikasi pengingat.

- **Pernikahan:** 10 Juli 2029 · Gedong Putih & Glass House, Bandung
- **Target anggaran:** Rp 185.000.000 (skenario Ideal)
- **Live:** https://wedding-rival-zamzam-elhasbi-anisa.vercel.app

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # output dist/
npm run lint     # tsc --noEmit
```

## Cara kerja

- **React 19 + Vite + TypeScript + Tailwind CSS 4.** Tidak ada backend.
- **Data tersimpan di `localStorage`** peramban (`bismillah_nikah_planner_data_v1_*`).
  Tidak ada akun, tidak ada server — data tidak berpindah perangkat dan tidak
  tercadangkan otomatis. Ekspor CSV / `.ics` secara berkala sebagai cadangan.
- **Sinkronisasi pasangan** memakai `BroadcastChannel`, jadi hanya antar-tab di
  peramban yang sama. Kode ruang (`NIKAH-RIVAL-ANISA`) hanya penanda bersama.
- **Email** tidak benar-benar terkirim dari aplikasi: tombol kirim hanya
  mencatat pratinjau di log; pengiriman sungguhan lewat tombol
  "Buka di Gmail / Mailbox" (mailto) atau disalin manual.
- **Data awal** (`src/data/initialData.ts`) adalah data contoh/template
  (8 tamu, 10 pos anggaran, 12 tugas, 10 vendor) — ganti dengan data asli
  sebelum dipakai serius. Data vendor (harga, rating, kontak) belum
  terverifikasi ke vendor yang bersangkutan.

## Struktur

```
src/
  App.tsx                 # Shell: header, banner countdown, tab, footer
  components/             # Dashboard, GuestList, Budget, Timeline, Vendor,
                          # MonthlyReport, + 3 modal (Email, Partner, Notifikasi)
  context/WeddingContext.tsx  # State + localStorage + BroadcastChannel
  data/initialData.ts     # Data contoh pasangan, tamu, anggaran, vendor
  services/
    calendarExport.ts     # Ekspor .ics + tautan Google Calendar
    emailService.ts       # Template email laporan & pengingat (pratinjau)
    exportService.ts      # Ekspor/impor CSV
  types/wedding.ts        # Tipe data
  utils/date.ts           # Parse/format tanggal lokal (WIB)
```

## Catatan

- File `metadata.json` berasal dari AI Studio (tempat aplikasi ini pertama
  dibuat). Kemampuan Gemini yang tercantum di sana saat ini **tidak dipakai**
  oleh kode mana pun.
- Tautan Google Spreadsheet di footer/banner mengarah ke spreadsheet
  "BISMILLAH NIKAH" — aksesnya tergantung izin berbagi dokumen tersebut.
