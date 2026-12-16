import { useRef } from 'react';
import {
  History,
  Play,
  RotateCcw,
  Shuffle,
  Upload,
  Download,
} from 'lucide-react';
import type { QuestionBank } from '../types/quiz';
import { downloadTemplateExcel } from '../utils/excelParser';

interface StartScreenProps {
  bank: QuestionBank;
  participantName: string;
  onParticipantNameChange: (name: string) => void;
  shuffleQuestions: boolean;
  onToggleShuffle: () => void;
  onStart: () => void;
  onUploadFile: (file: File) => void;
  onRevertDefaultBank: () => void;
  onOpenScoreLog: () => void;
  scoreLogCount: number;
  uploadError: string | null;
}

export function StartScreen({
  bank,
  participantName,
  onParticipantNameChange,
  shuffleQuestions,
  onToggleShuffle,
  onStart,
  onUploadFile,
  onRevertDefaultBank,
  onOpenScoreLog,
  scoreLogCount,
  uploadError,
}: StartScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pgCount = bank.questions.filter((q) => q.type === 'pg').length;
  const essaiCount = bank.questions.filter((q) => q.type === 'essai').length;
  const totalPoints = bank.questions.reduce((acc, q) => acc + q.points, 0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-5 md:p-8">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-[#E4E0D8] shadow-[0_4px_0_#E4E0D8] p-7 md:p-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-7">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1C1917]">
              Kuis Interaktif
            </h1>
            <p className="mt-2 text-base text-[#57534E]">
              {bank.questions.length} pertanyaan
              <span className="mx-2 text-[#D6D3CD]">•</span>
              {pgCount > 0 && <span>{pgCount} Pilihan Ganda</span>}
              {pgCount > 0 && essaiCount > 0 && <span> &amp; </span>}
              {essaiCount > 0 && <span>{essaiCount} Essai</span>}
              <span className="mx-2 text-[#D6D3CD]">•</span>
              <span className="tabular-nums">{totalPoints} Poin</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenScoreLog}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-[#44403C] bg-[#F6F4EF] hover:bg-[#ECE8DF] active:translate-y-[1px] transition shrink-0 cursor-pointer"
          >
            <History className="w-4 h-4 text-[#E85D3F]" />
            <span>Log Nilai</span>
            {scoreLogCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-xs rounded-md bg-[#1C1917] text-white tabular-nums">
                {scoreLogCount}
              </span>
            )}
          </button>
        </div>

        {/* Participant name input */}
        <div className="space-y-4 mb-7">
          <div>
            <label
              htmlFor="participant-name"
              className="block text-sm font-semibold text-[#44403C] mb-1.5"
            >
              Nama Peserta <span className="font-normal text-[#78716C]">(opsional)</span>
            </label>
            <input
              id="participant-name"
              type="text"
              value={participantName}
              onChange={(e) => onParticipantNameChange(e.target.value)}
              placeholder={`Contoh: Budi (kosong = Peserta #${scoreLogCount + 1})`}
              className="w-full h-14 px-4 rounded-2xl border-2 border-[#E4E0D8] bg-[#FAF9F6] text-base font-medium text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1C1917] focus:bg-white transition"
            />
          </div>

          <button
            type="button"
            onClick={onToggleShuffle}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border border-[#E4E0D8] bg-[#FAF9F6] hover:bg-[#F3F0E8] transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#44403C]">
              <Shuffle className="w-4 h-4 text-[#78716C]" />
              Acak urutan pertanyaan
            </span>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                shuffleQuestions ? 'bg-[#1C1917]' : 'bg-[#D6D3CD]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  shuffleQuestions ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onStart}
          className="w-full h-15 rounded-2xl bg-[#E85D3F] hover:bg-[#DC5133] text-white text-lg font-bold inline-flex items-center justify-center gap-2.5 border-b-[4px] border-[#B93D22] active:border-b-0 active:translate-y-[3px] transition cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          Mulai Kuis
        </button>

        {/* Error banner if uploaded file invalid */}
        {uploadError && (
          <div className="mt-4 p-3.5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm font-medium text-[#B91C1C]">
            {uploadError}
          </div>
        )}

        {/* Quiet footer actions for Excel management */}
        <div className="mt-7 pt-5 border-t border-[#EEEBE4] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#57534E] hover:text-[#1C1917] hover:bg-[#F6F4EF] transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Ganti File Excel / CSV
            </button>

            <button
              type="button"
              onClick={downloadTemplateExcel}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#57534E] hover:text-[#1C1917] hover:bg-[#F6F4EF] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Template Excel
            </button>
          </div>

          {bank.isCustom && (
            <button
              type="button"
              onClick={onRevertDefaultBank}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Pakai Soal Bawaan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
