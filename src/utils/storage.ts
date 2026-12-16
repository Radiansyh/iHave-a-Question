import type { QuestionBank, ScoreLogEntry } from '../types/quiz';

const SCORE_LOG_KEY = 'kuis_tablet_score_logs_v1';
const CUSTOM_BANK_KEY = 'kuis_tablet_custom_bank_v1';

export function loadScoreLogs(): ScoreLogEntry[] {
  try {
    const raw = localStorage.getItem(SCORE_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScoreLog(entry: ScoreLogEntry): ScoreLogEntry[] {
  const existing = loadScoreLogs();
  const updated = [entry, ...existing];
  try {
    localStorage.setItem(SCORE_LOG_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota errors gracefully
  }
  return updated;
}

export function clearScoreLogs(): void {
  try {
    localStorage.removeItem(SCORE_LOG_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function deleteScoreLogById(id: string): ScoreLogEntry[] {
  const updated = loadScoreLogs().filter((item) => item.id !== id);
  try {
    localStorage.setItem(SCORE_LOG_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function loadCustomQuestionBank(): QuestionBank | null {
  try {
    const raw = localStorage.getItem(CUSTOM_BANK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuestionBank;
    if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCustomQuestionBank(bank: QuestionBank): void {
  try {
    localStorage.setItem(CUSTOM_BANK_KEY, JSON.stringify(bank));
  } catch {
    // Ignore storage errors
  }
}

export function clearCustomQuestionBank(): void {
  try {
    localStorage.removeItem(CUSTOM_BANK_KEY);
  } catch {
    // Ignore storage errors
  }
}
