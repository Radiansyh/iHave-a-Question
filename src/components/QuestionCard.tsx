import { useState, useEffect, useRef } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type { OptionKey, Question } from '../types/quiz';
import { evaluateAnswer } from '../utils/excelParser';

export interface SubmittedFeedback {
  isCorrect: boolean;
  selectedOptionKey: OptionKey | null;
  correctOptionKey: OptionKey | null;
  userAnswerDisplay: string;
  correctAnswerDisplay: string;
  pointsEarned: number;
}

interface QuestionCardProps {
  question: Question;
  isLastQuestion: boolean;
  feedback: SubmittedFeedback | null;
  onSubmitAnswer: (rawInput: string) => void;
  onNext: () => void;
}

export function QuestionCard({
  question,
  isLastQuestion,
  feedback,
  onSubmitAnswer,
  onNext,
}: QuestionCardProps) {
  const [essayInput, setEssayInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEssayInput('');
    if (question.type === 'essai' && !feedback) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [question.id, question.type, feedback]);

  const handleEssaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback || !essayInput.trim()) return;
    onSubmitAnswer(essayInput);
  };

  const pgEval =
    feedback && question.type === 'pg'
      ? evaluateAnswer(question, feedback.selectedOptionKey ?? '')
      : null;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 md:space-y-6">
      {/* Main Question Card */}
      <div className="bg-white rounded-3xl border-2 border-[#E4E0D8] shadow-[0_5px_0_#E4E0D8] p-7 sm:p-9 md:p-11 min-h-[170px] md:min-h-[210px] flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3 mb-5">
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#F6F4EF] text-xs md:text-sm font-bold uppercase tracking-wide text-[#57534E]">
            {question.type === 'pg' ? 'Pilihan Ganda' : 'Essai'}
          </span>
          <span className="text-sm font-bold text-[#78716C] tabular-nums">
            +{question.points} poin
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#1C1917] leading-snug tracking-tight">
          {question.question}
        </h2>
      </div>

      {/* Multiple Choice Cards (2 to 5 options, tap to submit immediately) */}
      {question.type === 'pg' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((opt, idx) => {
            const isSelected = feedback?.selectedOptionKey === opt.key;
            const isCorrectOption = pgEval?.correctOptionKey === opt.key;
            const isLastOdd =
              question.options.length % 2 === 1 &&
              idx === question.options.length - 1;

            let cardStyle =
              'bg-white border-[#E4E0D8] border-b-[5px] border-b-[#DCD6CB] hover:border-[#1C1917] hover:border-b-[#1C1917] text-[#1C1917] cursor-pointer active:translate-y-[3px] active:border-b-2';
            let badgeStyle = 'bg-[#F6F4EF] border-[#E4E0D8] text-[#1C1917]';

            if (feedback) {
              if (isCorrectOption) {
                cardStyle =
                  'bg-[#ECFDF3] border-[#22C55E] border-b-[5px] border-b-[#16A34A] text-[#14532D] cursor-default';
                badgeStyle = 'bg-[#16A34A] border-[#16A34A] text-white';
              } else if (isSelected && !feedback.isCorrect) {
                cardStyle =
                  'bg-[#FEF2F2] border-[#EF4444] border-b-[5px] border-b-[#DC2626] text-[#7F1D1D] cursor-default';
                badgeStyle = 'bg-[#DC2626] border-[#DC2626] text-white';
              } else {
                cardStyle =
                  'bg-white/70 border-[#ECE8E0] border-b-[4px] border-b-[#E7E3DA] text-[#A8A29E] opacity-65 cursor-default';
                badgeStyle = 'bg-[#FAF9F6] border-[#ECE8E0] text-[#A8A29E]';
              }
            }

            return (
              <button
                key={opt.key}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => onSubmitAnswer(opt.key)}
                className={`w-full min-h-[82px] md:min-h-[96px] px-5 md:px-6 py-4 md:py-5 rounded-2xl border-2 text-left flex items-center gap-4 md:gap-5 transition ${cardStyle} ${
                  isLastOdd ? 'md:col-span-2' : ''
                }`}
              >
                <span
                  className={`w-11 h-11 md:w-12 md:h-12 rounded-xl border text-base md:text-lg font-extrabold flex items-center justify-center shrink-0 transition ${badgeStyle}`}
                >
                  {feedback && isCorrectOption ? (
                    <Check className="w-6 h-6 stroke-[3]" />
                  ) : feedback && isSelected && !feedback.isCorrect ? (
                    <X className="w-6 h-6 stroke-[3]" />
                  ) : (
                    opt.key
                  )}
                </span>
                <span className="text-lg md:text-xl font-bold leading-snug">
                  {opt.text}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Essay Answer Card */}
      {question.type === 'essai' && (
        <form
          onSubmit={handleEssaySubmit}
          className="bg-white rounded-3xl border-2 border-[#E4E0D8] shadow-[0_4px_0_#E4E0D8] p-5 md:p-7 flex flex-col sm:flex-row gap-3.5"
        >
          <input
            ref={inputRef}
            type="text"
            value={essayInput}
            disabled={Boolean(feedback)}
            onChange={(e) => setEssayInput(e.target.value)}
            placeholder="Ketik jawaban Anda di sini..."
            autoComplete="off"
            className={`flex-1 h-16 md:h-18 px-5 rounded-2xl border-2 text-lg md:text-xl font-semibold transition focus:outline-none ${
              feedback
                ? feedback.isCorrect
                  ? 'bg-[#ECFDF3] border-[#22C55E] text-[#14532D]'
                  : 'bg-[#FEF2F2] border-[#EF4444] text-[#7F1D1D]'
                : 'bg-[#FAF9F6] border-[#E4E0D8] text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:bg-white'
            }`}
          />

          {!feedback && (
            <button
              type="submit"
              disabled={!essayInput.trim()}
              className="h-16 md:h-18 px-8 rounded-2xl bg-[#1C1917] hover:bg-[#292524] disabled:bg-[#D6D3CD] disabled:border-[#C7C3BC] text-white text-base md:text-lg font-bold border-b-[4px] border-black active:border-b-0 active:translate-y-[3px] transition shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              Periksa Jawaban
            </button>
          )}
        </form>
      )}

      {/* Immediate Feedback Card */}
      {feedback && (
        <div
          className={`rounded-3xl border-2 p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            feedback.isCorrect
              ? 'bg-[#ECFDF3] border-[#86EFAC]'
              : 'bg-[#FEF2F2] border-[#FCA5A5]'
          }`}
        >
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-white shrink-0 ${
                  feedback.isCorrect ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                }`}
              >
                {feedback.isCorrect ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : (
                  <X className="w-4 h-4 stroke-[3]" />
                )}
              </span>
              <span
                className={`text-lg font-extrabold ${
                  feedback.isCorrect ? 'text-[#15803D]' : 'text-[#B91C1C]'
                }`}
              >
                {feedback.isCorrect
                  ? `Benar! +${feedback.pointsEarned} poin`
                  : 'Belum tepat'}
              </span>
            </div>

            {!feedback.isCorrect && (
              <p className="text-sm md:text-base text-[#44403C] pl-9">
                Jawaban benar:{' '}
                <strong className="text-[#1C1917]">{feedback.correctAnswerDisplay}</strong>
              </p>
            )}

            {question.explanation && (
              <p className="text-sm md:text-base text-[#57534E] leading-relaxed pl-9">
                {question.explanation}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onNext}
            className="w-full sm:w-auto h-14 md:h-15 px-8 rounded-2xl bg-[#E85D3F] hover:bg-[#DC5133] text-white text-base md:text-lg font-bold inline-flex items-center justify-center gap-2 border-b-[4px] border-[#B93D22] active:border-b-0 active:translate-y-[3px] transition shrink-0 cursor-pointer"
          >
            <span>{isLastQuestion ? 'Lihat Hasil' : 'Soal Berikutnya'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
