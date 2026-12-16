export type QuestionType = 'pg' | 'essai';

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface QuestionOption {
  key: OptionKey;
  text: string;
}

export interface Question {
  id: string;
  number: number;
  type: QuestionType;
  question: string;
  options: QuestionOption[];
  answer: string;
  points: number;
  explanation?: string;
}

export interface QuestionBank {
  sourceName: string;
  isCustom: boolean;
  questions: Question[];
}

export interface AnswerRecord {
  questionId: string;
  questionNumber: number;
  questionText: string;
  type: QuestionType;
  userAnswer: string;
  correctAnswerDisplay: string;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
}

export interface ScoreLogEntry {
  id: string;
  participantName: string;
  completedAt: string;
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  totalQuestions: number;
  sourceName: string;
  answers: AnswerRecord[];
}
