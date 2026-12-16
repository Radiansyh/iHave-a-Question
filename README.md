# Kuis Interaktif (Tablet-First)

Aplikasi web kuis interaktif yang dirancang untuk layar sentuh tablet, mendukung bank soal berbasis **Excel (`.xlsx`) / CSV**, soal **Pilihan Ganda (2–5 pilihan)** & **Essai** (*trim & ignore case*), skor langsung per soal, tombol reset, serta **Log Nilai** (termasuk export ke Excel).

## Cara Mengubah Bank Soal

Ada 2 cara yang bisa dipakai:

1. **Edit file bawaan**: Buka `public/questions.xlsx` di Microsoft Excel atau Google Sheets, ubah soalnya, lalu simpan (atau push ke GitHub untuk auto-deploy di Vercel).
2. **Upload langsung di tablet**: Klik **Ganti File Excel / CSV** di halaman awal aplikasi (tersimpan di browser tablet sampai Anda klik *Pakai Soal Bawaan*).

### Format Kolom Excel

| Kolom | Keterangan |
| :--- | :--- |
| `Tipe` | `PG` atau `Essai` (opsional, otomatis terdeteksi jika dikosongkan) |
| `Pertanyaan` | Teks soal (**wajib**) |
| `Opsi A` – `Opsi E` | Pilihan jawaban untuk PG (cukup isi 2–5 kolom; kosongkan semua untuk Essai) |
| `Jawaban` | Huruf (`A`–`E`) atau teks untuk PG; kata/kalimat untuk Essai (otomatis *trim* & *ignore case*, mendukung alternatif dipisah `\|`, misal `Soekarno \| Ir. Soekarno`) |
| `Poin` | Bobot nilai per soal (default `10`) |
| `Pembahasan` | Penjelasan singkat setelah menjawab (opsional) |

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Deploy ke Vercel

1. Push folder proyek ini ke repository GitHub/GitLab/Bitbucket.
2. Buka [vercel.com](https://vercel.com) -> **Add New Project** -> pilih repository Anda.
3. Klik **Deploy** (Vite akan terdeteksi otomatis tanpa perlu konfigurasi tambahan).
