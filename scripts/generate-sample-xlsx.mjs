import * as XLSX from 'xlsx';
import fs from 'node:fs';
import path from 'node:path';

const sampleQuestions = [
  {
    Tipe: 'PG',
    Pertanyaan: 'Manakah penulisan kata baku yang benar menurut KBBI?',
    'Opsi A': 'Aktifitas',
    'Opsi B': 'Aktivitas',
    'Opsi C': 'Aktipitas',
    'Opsi D': '',
    'Opsi E': '',
    Jawaban: 'B',
    Poin: 10,
    Pembahasan: 'Bentuk baku yang sesuai kaidah KBBI adalah "aktivitas".',
  },
  {
    Tipe: 'PG',
    Pertanyaan: 'Tanda baca yang tepat digunakan untuk memisahkan anak kalimat yang mendahului induk kalimat adalah...',
    'Opsi A': 'Tanda titik (.)',
    'Opsi B': 'Tanda titik koma (;)',
    'Opsi C': 'Tanda koma (,)',
    'Opsi D': 'Tanda titik dua (:)',
    'Opsi E': '',
    Jawaban: 'C',
    Poin: 10,
    Pembahasan: 'Sesuai EYD V, tanda koma dipakai di belakang anak kalimat yang mendahului induk kalimat.',
  },
  {
    Tipe: 'PG',
    Pertanyaan: 'Imbuhan yang diletakkan di awal dan di akhir kata dasar secara bersamaan disebut...',
    'Opsi A': 'Prefiks',
    'Opsi B': 'Sufiks',
    'Opsi C': 'Infiks',
    'Opsi D': 'Konfiks',
    'Opsi E': 'Klitika',
    Jawaban: 'D',
    Poin: 10,
    Pembahasan: 'Konfiks merupakan imbuhan gabungan seperti "ke-an" atau "per-an".',
  },
  {
    Tipe: 'Essai',
    Pertanyaan: 'Tuliskan bentuk baku dari kata tidak baku "apotik"!',
    'Opsi A': '',
    'Opsi B': '',
    'Opsi C': '',
    'Opsi D': '',
    'Opsi E': '',
    Jawaban: 'apotek',
    Poin: 15,
    Pembahasan: 'Penulisan baku menurut KBBI adalah "apotek".',
  },
  {
    Tipe: 'PG',
    Pertanyaan: 'Kalimat yang memiliki gagasan jelas, hemat kata, dan sesuai kaidah kebahasaan disebut...',
    'Opsi A': 'Kalimat majemuk',
    'Opsi B': 'Kalimat efektif',
    'Opsi C': 'Kalimat pasif',
    'Opsi D': 'Kalimat persuasif',
    'Opsi E': 'Kalimat retoris',
    Jawaban: 'B',
    Poin: 10,
    Pembahasan: 'Kalimat efektif menyampaikan gagasan secara tepat, lugas, dan tidak bertele-tele.',
  },
  {
    Tipe: 'Essai',
    Pertanyaan: 'Siapakah sastrawan Indonesia pelopor Angkatan 45 yang terkenal dengan puisi "Aku"?',
    'Opsi A': '',
    'Opsi B': '',
    'Opsi C': '',
    'Opsi D': '',
    'Opsi E': '',
    Jawaban: 'Chairil Anwar',
    Poin: 15,
    Pembahasan: 'Puisi "Aku" ditulis oleh Chairil Anwar pada tahun 1943.',
  },
  {
    Tipe: 'PG',
    Pertanyaan: 'Penulisan kata depan "di" yang benar di bawah ini adalah...',
    'Opsi A': 'Dirumah',
    'Opsi B': 'Di baca',
    'Opsi C': 'Di kampus',
    'Opsi D': 'Diatas',
    'Opsi E': '',
    Jawaban: 'C',
    Poin: 10,
    Pembahasan: 'Kata depan "di" yang menunjukkan tempat ditulis terpisah dari kata yang mengikutinya.',
  },
  {
    Tipe: 'Essai',
    Pertanyaan: 'Tuliskan kepanjangan dari singkatan "KBBI"!',
    'Opsi A': '',
    'Opsi B': '',
    'Opsi C': '',
    'Opsi D': '',
    'Opsi E': '',
    Jawaban: 'Kamus Besar Bahasa Indonesia',
    Poin: 20,
    Pembahasan: 'KBBI adalah Kamus Besar Bahasa Indonesia.',
  },
];

const worksheet = XLSX.utils.json_to_sheet(sampleQuestions);
worksheet['!cols'] = [
  { wch: 10 },
  { wch: 56 },
  { wch: 22 },
  { wch: 22 },
  { wch: 22 },
  { wch: 22 },
  { wch: 22 },
  { wch: 28 },
  { wch: 8 },
  { wch: 52 },
];

const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Bank Soal');

const outDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'questions.xlsx');
XLSX.writeFile(workbook, outFile);

console.log(`Generated sample Excel question bank at: ${outFile}`);
