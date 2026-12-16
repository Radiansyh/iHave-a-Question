import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Home,
  RotateCcw,
  X,
} from 'lucide-react';
import type { AnswerRecord } from '../types/quiz';

interface ResultScreenProps {
  participantName: string;
  score: number;
  maxScore: number;
  answers: AnswerRecord[];
  onRestartQuiz: () => void;
  onBackToStart: () => void;
  onOpenScoreLog: () => void;
  scoreLogCount: number;
}

export function ResultScreen({
  participantName,
  score,
  maxScore,
  answers,
  onRestartQuiz,
  onBackToStart,
  onOpenScoreLog,
  scoreLogCount,
}: ResultScreenProps) {
  const [showReview, setShowReview] = useState(false);

  const correctCount = answers.filter((a) => a.isCorrect).length;
  const totalQuestions = answers.length;
  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  let summaryMessage = 'Bagus, terus berlatih!';
  if (percentage >= 90) summaryMessage = 'Luar biasa!';
  else if (percentage >= 75) summaryMessage = 'Hasil yang sangat baik!';
  else if (percentage >= 50) summaryMessage = 'Cukup baik, bisa dicoba lagi!';

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-5 md:p-8">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E4E0D8] shadow-[0_4px_0_#E4E0D8] p-7 md:p-10">
        {/* Participant name */}
        <div className="mb-5">
          <span className="text-sm font-semibold text-[#78716C] truncate block">
            {participantName}
          </span>
        </div>

        {/* Score highlight */}
        <div className="text-center py-6 px-4 rounded-2xl bg-[#FAF9F6] border border-[#EEEBE4] mb-6">
          <p className="text-sm font-semibold text-[#78716C] mb-1">{summaryMessage}</p>
          <div className="text-5xl md:text-6xl font-extrabold text-[#1C1917] tabular-nums tracking-tight">
            {score}
            <span className="text-2xl md:text-3xl font-bold text-[#A8A29E]">
              {' '}
              / {maxScore}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-center gap-4 text-sm font-semibold text-[#57534E] tabular-nums">
            <span>Nilai {percentage}%</span>
            <span className="text-[#D6D3CD]">•</span>
            <span className="text-[#15803D]">{correctCount} Benar</span>
            <span className="text-[#D6D3CD]">•</span>
            <span className="text-[#B91C1C]">{totalQuestions - correctCount} Salah</span>
          </div>
        </div>

        {/* Primary actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <button
            type="button"
            onClick={onRestartQuiz}
            className="h-14 rounded-2xl bg-[#E85D3F] hover:bg-[#DC5133] text-white text-base font-bold inline-flex items-center justify-center gap-2 border-b-[4px] border-[#B93D22] active:border-b-0 active:translate-y-[3px] transition cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Ulangi Kuis
          </button>

          <button
            type="button"
            onClick={onBackToStart}
            className="h-14 rounded-2xl bg-[#1C1917] hover:bg-[#292524] text-white text-base font-bold inline-flex items-center justify-center gap-2 border-b-[4px] border-black active:border-b-0 active:translate-y-[3px] transition cursor-pointer"
          >
            <Home className="w-5 h-5" />
            Peserta Baru
          </button>
        </div>

        {/* Secondary actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#44403C] bg-[#F6F4EF] hover:bg-[#ECE8DF] transition cursor-pointer"
          >
            <span>Rincian Jawaban</span>
            {showReview ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenScoreLog}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#44403C] bg-[#F6F4EF] hover:bg-[#ECE8DF] transition cursor-pointer"
          >
            <History className="w-4 h-4 text-[#E85D3F]" />
            <span>Log Nilai ({scoreLogCount})</span>
          </button>
        </div>

        {/* Collapsible review list */}
        {showReview && (
          <div className="mt-5 pt-5 border-t border-[#EEEBE4] space-y-3 max-h-[42vh] overflow-y-auto pr-1">
            {answers.map((item, idx) => (
              <div
                key={`${item.questionId}-${idx}`}
                className="p-4 rounded-2xl border border-[#EEEBE4] bg-[#FAF9F6] flex items-start gap-3"
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5 ${
                    item.isCorrect ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                  }`}
                >
                  {item.isCorrect ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : (
                    <X className="w-3.5 h-3.5 stroke-[3]" />
                  )}
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold text-[#1C1917] leading-snug">
                    {idx + 1}. {item.questionText}
                  </p>
                  <p className="mt-1 text-[#57534E]">
                    Jawaban Anda:{' '}
                    <span
                      className={`font-semibold ${
                        item.isCorrect ? 'text-[#15803D]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {item.userAnswer || '-'}
                    </span>
                  </p>
                  {!item.isCorrect && (
                    <p className="text-[#57534E]">
                      Kunci:{' '}
                      <span className="font-semibold text-[#1C1917]">
                        {item.correctAnswerDisplay}
                      </span>
                    </p>
                  )}
                </div>
                <span className="text-xs font-bold text-[#78716C] tabular-nums shrink-0">
                  +{item.pointsEarned}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
