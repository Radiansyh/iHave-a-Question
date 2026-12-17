import * as XLSX from 'xlsx';
import type { OptionKey, Question, QuestionOption, QuestionType, ScoreLogEntry } from '../types/quiz';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ');
}

function getField(row: Record<string, unknown>, aliases: string[]): string {
  for (const [key, val] of Object.entries(row)) {
    const normalizedKey = normalizeHeader(key);
    if (aliases.includes(normalizedKey)) {
      if (val === undefined || val === null) return '';
      return String(val).trim();
    }
  }
  return '';
}

function detectType(rawType: string, options: QuestionOption[]): QuestionType {
  const normalized = normalizeText(rawType);
  if (
    normalized === 'essai' ||
    normalized === 'essay' ||
    normalized === 'isian' ||
    normalized === 'uraian'
  ) {
    return 'essai';
  }
  if (
    normalized === 'pg' ||
    normalized === 'pilihan ganda' ||
    normalized === 'mc' ||
    normalized === 'multiple choice'
  ) {
    return options.length >= 2 ? 'pg' : 'essai';
  }
  return options.length >= 2 ? 'pg' : 'essai';
}

export function parseQuestionsFromArrayBuffer(buffer: ArrayBuffer): Question[] {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('File tidak memiliki sheet yang dapat dibaca.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: false,
  });

  const questions: Question[] = [];

  rawRows.forEach((row, index) => {
    const questionText = getField(row, [
      'pertanyaan',
      'soal',
      'question',
      'teks soal',
      'teks pertanyaan',
    ]);

    if (!questionText) return;

    const options: QuestionOption[] = [];
    OPTION_KEYS.forEach((key) => {
      const lower = key.toLowerCase();
      const optionText = getField(row, [
        `opsi ${lower}`,
        `pilihan ${lower}`,
        `option ${lower}`,
        lower,
      ]);
      if (optionText) {
        options.push({ key, text: optionText });
      }
    });

    const rawType = getField(row, ['tipe', 'jenis', 'type', 'format']);
    const type = detectType(rawType, options);

    const answer = getField(row, [
      'jawaban',
      'kunci',
      'kunci jawaban',
      'answer',
      'correct',
      'correct answer',
    ]);

    const rawPoints = getField(row, ['poin', 'skor', 'bobot', 'nilai', 'points', 'score']);
    const parsedPoints = Number(rawPoints);
    const points = Number.isFinite(parsedPoints) && parsedPoints > 0 ? parsedPoints : 10;

    const explanation = getField(row, [
      'pembahasan',
      'penjelasan',
      'explanation',
      'catatan',
      'note',
    ]);

    questions.push({
      id: `q-${index + 1}-${Math.random().toString(36).slice(2, 7)}`,
      number: questions.length + 1,
      type,
      question: questionText,
      options: type === 'pg' ? options.slice(0, 5) : [],
      answer,
      points,
      explanation: explanation || undefined,
    });
  });

  if (questions.length === 0) {
    throw new Error(
      'Tidak ditemukan soal yang valid. Pastikan ada kolom "Pertanyaan" dan minimal satu baris soal.'
    );
  }

  return questions;
}

export function getCorrectAnswerDisplay(question: Question): string {
  if (question.type === 'pg') {
    const normalizedAns = normalizeText(question.answer);
    const matchedByKey = question.options.find(
      (opt) => opt.key.toLowerCase() === normalizedAns
    );
    if (matchedByKey) {
      return `${matchedByKey.key}. ${matchedByKey.text}`;
    }

    const matchedByText = question.options.find(
      (opt) => normalizeText(opt.text) === normalizedAns
    );
    if (matchedByText) {
      return `${matchedByText.key}. ${matchedByText.text}`;
    }

    return question.answer || '-';
  }

  const variants = question.answer
    .split('|')
    .map((v) => v.trim())
    .filter(Boolean);

  return variants.length > 0 ? variants[0] : '-';
}

function parseEssayListItems(value: string): string[] {
  return value
    .split(/[,;]+/)
    .map((item) => normalizeText(item))
    .filter(Boolean);
}

function isEssayVariantMatch(userInput: string, expectedVariant: string): boolean {
  const normalizedUser = normalizeText(userInput);
  const normalizedVariant = normalizeText(expectedVariant);

  if (!normalizedUser || !normalizedVariant) {
    return false;
  }

  if (normalizedUser === normalizedVariant) {
    return true;
  }

  // Jangan pecah angka desimal dengan koma (mis. "3,14") sebagai daftar item
  if (/^-?\d+,\d+$/.test(normalizedVariant)) {
    return false;
  }

  const expectedItems = parseEssayListItems(expectedVariant);
  if (expectedItems.length <= 1) {
    return false;
  }

  const userItems = parseEssayListItems(userInput);
  if (userItems.length !== expectedItems.length) {
    return false;
  }

  const sortedExpected = [...expectedItems].sort();
  const sortedUser = [...userItems].sort();

  return sortedExpected.every((item, idx) => item === sortedUser[idx]);
}

export function evaluateAnswer(
  question: Question,
  input: string
): {
  isCorrect: boolean;
  correctOptionKey: OptionKey | null;
  correctAnswerDisplay: string;
  userAnswerDisplay: string;
} {
  const correctAnswerDisplay = getCorrectAnswerDisplay(question);

  if (question.type === 'pg') {
    const selectedOption = question.options.find((opt) => opt.key === input);
    const normalizedAns = normalizeText(question.answer);

    const correctOption =
      question.options.find((opt) => opt.key.toLowerCase() === normalizedAns) ??
      question.options.find((opt) => normalizeText(opt.text) === normalizedAns) ??
      null;

    const isCorrect = Boolean(
      selectedOption && correctOption && selectedOption.key === correctOption.key
    );

    return {
      isCorrect,
      correctOptionKey: correctOption?.key ?? null,
      correctAnswerDisplay,
      userAnswerDisplay: selectedOption
        ? `${selectedOption.key}. ${selectedOption.text}`
        : input,
    };
  }

  // Essai: trim + ignore case, mendukung alternatif dipisah "|", serta urutan fleksibel untuk daftar dipisah koma/titik koma
  const acceptedVariants = question.answer
    .split('|')
    .map((variant) => variant.trim())
    .filter(Boolean);

  const isCorrect = acceptedVariants.some((variant) =>
    isEssayVariantMatch(input, variant)
  );

  return {
    isCorrect,
    correctOptionKey: null,
    correctAnswerDisplay,
    userAnswerDisplay: input.trim(),
  };
}

export function downloadTemplateExcel(): void {
  const sampleRows = [
    {
      Tipe: 'PG',
      Pertanyaan: 'Manakah penulisan kata baku yang benar menurut KBBI?',
      'Opsi A': 'Aktifitas',
      'Opsi B': 'Aktivitas',
      'Opsi C': 'Aktipitas',
      'Opsi D': 'Aktipitas',
      'Opsi E': '',
      Jawaban: 'B',
      Poin: 10,
      Pembahasan: 'Bentuk baku yang benar dalam KBBI adalah "aktivitas".',
    },
    {
      Tipe: 'PG',
      Pertanyaan: 'Imbuhan yang diletakkan di awal dan akhir kata dasar secara bersamaan disebut?',
      'Opsi A': 'Prefiks',
      'Opsi B': 'Sufiks',
      'Opsi C': 'Infiks',
      'Opsi D': 'Konfiks',
      'Opsi E': 'Afiksasi',
      Jawaban: 'D',
      Poin: 10,
      Pembahasan: 'Konfiks adalah imbuhan gabungan di awal dan akhir kata, contohnya "ke-an".',
    },
    {
      Tipe: 'Essai',
      Pertanyaan: 'Tuliskan bentuk baku dari kata "apotik"!',
      'Opsi A': '',
      'Opsi B': '',
      'Opsi C': '',
      'Opsi D': '',
      'Opsi E': '',
      Jawaban: 'apotek',
      Poin: 15,
      Pembahasan: 'Bentuk baku yang sesuai KBBI adalah "apotek".',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  worksheet['!cols'] = [
    { wch: 10 },
    { wch: 52 },
    { wch: 20 },
    { wch: 20 },
    { wch: 20 },
    { wch: 20 },
    { wch: 20 },
    { wch: 22 },
    { wch: 8 },
    { wch: 45 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Bank Soal');
  XLSX.writeFile(workbook, 'template-bank-soal.xlsx');
}

export function exportScoreLogsToExcel(logs: ScoreLogEntry[]): void {
  const rows = logs.map((entry, idx) => ({
    No: idx + 1,
    Waktu: new Date(entry.completedAt).toLocaleString('id-ID'),
    Peserta: entry.participantName,
    Skor: entry.score,
    'Skor Maksimal': entry.maxScore,
    'Nilai (%)': `${entry.percentage}%`,
    Benar: entry.correctCount,
    'Total Soal': entry.totalQuestions,
    'Sumber Soal': entry.sourceName,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 22 },
    { wch: 24 },
    { wch: 10 },
    { wch: 15 },
    { wch: 12 },
    { wch: 10 },
    { wch: 12 },
    { wch: 24 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Log Nilai');
  XLSX.writeFile(workbook, 'log-nilai-kuis.xlsx');
}
