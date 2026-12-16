import { useEffect, useState, useCallback } from 'react';
import type {
  AnswerRecord,
  OptionKey,
  Question,
  QuestionBank,
  ScoreLogEntry,
} from './types/quiz';
import {
  evaluateAnswer,
  parseQuestionsFromArrayBuffer,
} from './utils/excelParser';
import {
  clearCustomQuestionBank,
  clearScoreLogs,
  deleteScoreLogById,
  loadCustomQuestionBank,
  loadScoreLogs,
  saveCustomQuestionBank,
  saveScoreLog,
} from './utils/storage';
import { StartScreen } from './components/StartScreen';
import { QuizHeader } from './components/QuizHeader';
import { QuestionCard, type SubmittedFeedback } from './components/QuestionCard';
import { ResultScreen } from './components/ResultScreen';
import { ResetModal } from './components/ResetModal';
import { ScoreLogModal } from './components/ScoreLogModal';

type QuizPhase = 'start' | 'playing' | 'finished';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [bank, setBank] = useState<QuestionBank | null>(null);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [phase, setPhase] = useState<QuizPhase>('start');
  const [participantInput, setParticipantInput] = useState('');
  const [activeParticipant, setActiveParticipant] = useState('');
  const [shuffleQuestions, setShuffleQuestions] = useState(false);

  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [feedback, setFeedback] = useState<SubmittedFeedback | null>(null);

  const [scoreLogs, setScoreLogs] = useState<ScoreLogEntry[]>(() => loadScoreLogs());
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isScoreLogOpen, setIsScoreLogOpen] = useState(false);

  const loadDefaultBank = useCallback(async () => {
    try {
      setLoadingError(null);
      const response = await fetch(`/questions.xlsx?t=${Date.now()}`);
      if (!response.ok) {
        throw new Error('File bank soal bawaan (public/questions.xlsx) tidak ditemukan.');
      }
      const buffer = await response.arrayBuffer();
      const questions = parseQuestionsFromArrayBuffer(buffer);
      setBank({
        sourceName: 'questions.xlsx',
        isCustom: false,
        questions,
      });
    } catch (err) {
      setLoadingError(
        err instanceof Error ? err.message : 'Gagal memuat file bank soal.'
      );
    }
  }, []);

  useEffect(() => {
    const customBank = loadCustomQuestionBank();
    if (customBank) {
      setBank(customBank);
    } else {
      void loadDefaultBank();
    }
  }, [loadDefaultBank]);

  const maxScore = sessionQuestions.reduce((acc, q) => acc + q.points, 0);

  const startSession = (overrideName?: string) => {
    if (!bank) return;
    const chosenName =
      (overrideName ?? participantInput).trim() ||
      `Peserta #${scoreLogs.length + 1}`;
    const preparedQuestions = shuffleQuestions
      ? shuffleArray(bank.questions)
      : [...bank.questions];

    setActiveParticipant(chosenName);
    setSessionQuestions(preparedQuestions);
    setCurrentIndex(0);
    setScore(0);
    setAnswers([]);
    setFeedback(null);
    setPhase('playing');
  };

  const handleSubmitAnswer = (rawInput: string) => {
    const currentQuestion = sessionQuestions[currentIndex];
    if (!currentQuestion || feedback) return;

    const result = evaluateAnswer(currentQuestion, rawInput);
    const pointsEarned = result.isCorrect ? currentQuestion.points : 0;

    setScore((prev) => prev + pointsEarned);
    setFeedback({
      isCorrect: result.isCorrect,
      selectedOptionKey:
        currentQuestion.type === 'pg' ? (rawInput as OptionKey) : null,
      correctOptionKey: result.correctOptionKey,
      userAnswerDisplay: result.userAnswerDisplay,
      correctAnswerDisplay: result.correctAnswerDisplay,
      pointsEarned,
    });

    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        questionNumber: currentIndex + 1,
        questionText: currentQuestion.question,
        type: currentQuestion.type,
        userAnswer: result.userAnswerDisplay,
        correctAnswerDisplay: result.correctAnswerDisplay,
        isCorrect: result.isCorrect,
        pointsEarned,
        maxPoints: currentQuestion.points,
      },
    ]);
  };

  const handleNextQuestion = () => {
    if (!bank) return;
    const isLast = currentIndex + 1 >= sessionQuestions.length;

    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
      setFeedback(null);
      return;
    }

    // Finish & persist to Score Log
    const totalMax = sessionQuestions.reduce((acc, q) => acc + q.points, 0);
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const percentage = totalMax > 0 ? Math.round((score / totalMax) * 100) : 0;

    const newLog: ScoreLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      participantName: activeParticipant,
      completedAt: new Date().toISOString(),
      score,
      maxScore: totalMax,
      percentage,
      correctCount,
      totalQuestions: sessionQuestions.length,
      sourceName: bank.sourceName,
      answers,
    };

    const updatedLogs = saveScoreLog(newLog);
    setScoreLogs(updatedLogs);
    setPhase('finished');
  };

  const handleUploadFile = async (file: File) => {
    try {
      setUploadError(null);
      const buffer = await file.arrayBuffer();
      const questions = parseQuestionsFromArrayBuffer(buffer);
      const customBank: QuestionBank = {
        sourceName: file.name,
        isCustom: true,
        questions,
      };
      saveCustomQuestionBank(customBank);
      setBank(customBank);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Gagal membaca file. Pastikan format Excel (.xlsx) atau CSV valid.'
      );
    }
  };

  const handleRevertDefaultBank = () => {
    clearCustomQuestionBank();
    setUploadError(null);
    void loadDefaultBank();
  };

  const handleConfirmReset = () => {
    setIsResetModalOpen(false);
    startSession(activeParticipant);
  };

  const handleBackToStart = () => {
    setIsResetModalOpen(false);
    setParticipantInput('');
    setPhase('start');
  };

  const handleDeleteLog = (id: string) => {
    setScoreLogs(deleteScoreLogById(id));
  };

  const handleClearAllLogs = () => {
    clearScoreLogs();
    setScoreLogs([]);
  };

  if (loadingError && !bank) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#E4E0D8] p-7 text-center">
          <h1 className="text-xl font-bold text-[#1C1917]">Bank Soal Tidak Ditemukan</h1>
          <p className="mt-2 text-sm text-[#57534E]">{loadingError}</p>
          <button
            type="button"
            onClick={() => void loadDefaultBank()}
            className="mt-5 h-12 px-6 rounded-2xl bg-[#1C1917] text-white text-sm font-bold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!bank) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-6">
        <div className="text-sm font-semibold text-[#78716C]">Memuat bank soal...</div>
      </div>
    );
  }

  const currentQuestion = sessionQuestions[currentIndex];

  return (
    <main className="min-h-[100dvh] bg-[#F6F4EF] text-[#1C1917]">
      {phase === 'start' && (
        <StartScreen
          bank={bank}
          participantName={participantInput}
          onParticipantNameChange={setParticipantInput}
          shuffleQuestions={shuffleQuestions}
          onToggleShuffle={() => setShuffleQuestions((prev) => !prev)}
          onStart={() => startSession()}
          onUploadFile={(file) => void handleUploadFile(file)}
          onRevertDefaultBank={handleRevertDefaultBank}
          onOpenScoreLog={() => setIsScoreLogOpen(true)}
          scoreLogCount={scoreLogs.length}
          uploadError={uploadError}
        />
      )}

      {phase === 'playing' && currentQuestion && (
        <div className="min-h-[100dvh] flex flex-col justify-between p-5 md:p-8 gap-6">
          <QuizHeader
            currentIndex={currentIndex}
            totalQuestions={sessionQuestions.length}
            score={score}
            maxScore={maxScore}
            participantName={activeParticipant}
            onRequestReset={() => setIsResetModalOpen(true)}
          />

          <div className="flex-1 flex items-center justify-center">
            <QuestionCard
              question={currentQuestion}
              isLastQuestion={currentIndex + 1 >= sessionQuestions.length}
              feedback={feedback}
              onSubmitAnswer={handleSubmitAnswer}
              onNext={handleNextQuestion}
            />
          </div>

          <div className="h-2 shrink-0" />
        </div>
      )}

      {phase === 'finished' && (
        <ResultScreen
          participantName={activeParticipant}
          score={score}
          maxScore={maxScore}
          answers={answers}
          onRestartQuiz={() => startSession(activeParticipant)}
          onBackToStart={handleBackToStart}
          onOpenScoreLog={() => setIsScoreLogOpen(true)}
          scoreLogCount={scoreLogs.length}
        />
      )}

      <ResetModal
        isOpen={isResetModalOpen}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirmReset={handleConfirmReset}
        onBackToStart={handleBackToStart}
      />

      <ScoreLogModal
        isOpen={isScoreLogOpen}
        logs={scoreLogs}
        onClose={() => setIsScoreLogOpen(false)}
        onDeleteEntry={handleDeleteLog}
        onClearAll={handleClearAllLogs}
      />
    </main>
  );
}
