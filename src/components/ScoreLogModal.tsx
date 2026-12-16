import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Trash2,
  X,
} from 'lucide-react';
import type { ScoreLogEntry } from '../types/quiz';
import { exportScoreLogsToExcel } from '../utils/excelParser';

interface ScoreLogModalProps {
  isOpen: boolean;
  logs: ScoreLogEntry[];
  onClose: () => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function ScoreLogModal({
  isOpen,
  logs,
  onClose,
  onDeleteEntry,
  onClearAll,
}: ScoreLogModalProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmClearAll(false);
    setExpandedId(null);
    onClose();
  };

  const handleClearAll = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    onClearAll();
    setConfirmClearAll(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#1C1917]/40 backdrop-blur-[2px]"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86dvh] bg-white rounded-3xl border border-[#E4E0D8] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EEEBE4] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[#1C1917]">Log Nilai</h3>
            <p className="text-xs font-medium text-[#78716C] mt-0.5">
              {logs.length === 0
                ? 'Belum ada riwayat nilai yang tercatat'
                : `${logs.length} riwayat sesi tersimpan di perangkat ini`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-10 h-10 rounded-xl bg-[#F6F4EF] hover:bg-[#ECE8DF] text-[#44403C] flex items-center justify-center transition cursor-pointer"
            aria-label="Tutup log nilai"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action bar */}
        {logs.length > 0 && (
          <div className="px-6 py-3 bg-[#FAF9F6] border-b border-[#EEEBE4] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => exportScoreLogsToExcel(logs)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E4E0D8] hover:border-[#1C1917] text-xs font-bold text-[#1C1917] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#E85D3F]" />
              Export ke Excel (.xlsx)
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                confirmClearAll
                  ? 'bg-[#DC2626] text-white'
                  : 'text-[#B91C1C] hover:bg-[#FEF2F2]'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              {confirmClearAll ? 'Klik lagi untuk hapus semua' : 'Hapus Semua Log'}
            </button>
          </div>
        )}

        {/* Log list */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-3">
          {logs.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#78716C]">
              Selesaikan satu sesi kuis terlebih dahulu, maka nilai akan otomatis tercatat di sini.
            </div>
          ) : (
            logs.map((entry) => {
              const isExpanded = expandedId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-[#E4E0D8] bg-[#FAF9F6] overflow-hidden"
                >
                  <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-[#1C1917] text-base truncate">
                          {entry.participantName}
                        </span>
                        <span className="text-xs text-[#78716C]">
                          {formatDateTime(entry.completedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-[#78716C] mt-0.5 truncate">
                        {entry.correctCount}/{entry.totalQuestions} benar
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right mr-1">
                        <div className="text-base font-extrabold text-[#1C1917] tabular-nums">
                          {entry.score}{' '}
                          <span className="text-xs font-semibold text-[#78716C]">
                            / {entry.maxScore}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-[#E85D3F] tabular-nums">
                          {entry.percentage}%
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : entry.id)
                        }
                        className="w-9 h-9 rounded-xl bg-white border border-[#E4E0D8] hover:border-[#1C1917] text-[#44403C] flex items-center justify-center transition cursor-pointer"
                        aria-label="Lihat rincian jawaban"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        className="w-9 h-9 rounded-xl bg-white border border-[#E4E0D8] hover:border-[#DC2626] hover:text-[#DC2626] text-[#78716C] flex items-center justify-center transition cursor-pointer"
                        aria-label="Hapus entri log"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && entry.answers.length > 0 && (
                    <div className="px-4 pb-4 pt-3 border-t border-[#E8E4DC] bg-white space-y-2">
                      {entry.answers.map((ans, idx) => (
                        <div
                          key={`${entry.id}-${idx}`}
                          className="flex items-start gap-2.5 text-xs"
                        >
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5 ${
                              ans.isCorrect ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                            }`}
                          >
                            {ans.isCorrect ? (
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            ) : (
                              <X className="w-2.5 h-2.5 stroke-[3]" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[#1C1917]">
                              {idx + 1}. {ans.questionText}
                            </p>
                            <p className="text-[#57534E]">
                              Jawab: <span className="font-semibold">{ans.userAnswer || '-'}</span>
                              {!ans.isCorrect && (
                                <>
                                  {' '}
                                  • Kunci:{' '}
                                  <span className="font-semibold text-[#1C1917]">
                                    {ans.correctAnswerDisplay}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                          <span className="font-bold text-[#78716C] tabular-nums shrink-0">
                            +{ans.pointsEarned}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
