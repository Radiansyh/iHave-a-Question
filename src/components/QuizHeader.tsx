import { RotateCcw } from 'lucide-react';

interface QuizHeaderProps {
  currentIndex: number;
  totalQuestions: number;
  score: number;
  maxScore: number;
  participantName: string;
  onRequestReset: () => void;
}

export function QuizHeader({
  currentIndex,
  totalQuestions,
  score,
  maxScore,
  participantName,
  onRequestReset,
}: QuizHeaderProps) {
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  return (
    <header className="w-full max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-3 py-1.5 rounded-xl bg-white border border-[#E4E0D8] text-sm font-bold text-[#1C1917] tabular-nums shrink-0">
            {currentIndex + 1} / {totalQuestions}
          </span>
          <span className="text-sm font-medium text-[#78716C] truncate hidden sm:inline">
            {participantName}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-1.5 rounded-xl bg-[#FEF3C7] border border-[#F5D061] text-sm font-bold text-[#92400E] tabular-nums">
            Skor: {score}
            <span className="font-medium text-[#B45309]/70"> / {maxScore}</span>
          </div>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#E4E0D8] text-sm font-semibold text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF9F6] active:translate-y-[1px] transition cursor-pointer"
            aria-label="Reset kuis"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full bg-[#E7E3DA] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#E85D3F] transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </header>
  );
}
