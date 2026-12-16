import { RotateCcw } from 'lucide-react';

interface ResetModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirmReset: () => void;
  onBackToStart: () => void;
}

export function ResetModal({
  isOpen,
  onCancel,
  onConfirmReset,
  onBackToStart,
}: ResetModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#1C1917]/40 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl border border-[#E4E0D8] shadow-xl p-6 md:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-11 h-11 rounded-2xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mb-4">
          <RotateCcw className="w-5 h-5" />
        </div>

        <h3 className="text-xl font-bold text-[#1C1917]">Reset Pertanyaan?</h3>
        <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
          Progres soal dan skor sesi ini akan dikosongkan dan dimulai dari awal.
          Log nilai sebelumnya tetap aman tersimpan.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirmReset}
            className="w-full h-12 rounded-2xl bg-[#E85D3F] hover:bg-[#DC5133] text-white text-sm font-bold border-b-[3px] border-[#B93D22] active:border-b-0 active:translate-y-[2px] transition cursor-pointer"
          >
            Ya, Ulangi dari Soal 1
          </button>

          <button
            type="button"
            onClick={onBackToStart}
            className="w-full h-12 rounded-2xl bg-[#F6F4EF] hover:bg-[#ECE8DF] text-[#1C1917] text-sm font-semibold transition cursor-pointer"
          >
            Kembali ke Halaman Awal
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full h-11 rounded-2xl text-[#78716C] hover:text-[#1C1917] text-sm font-semibold transition cursor-pointer"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
