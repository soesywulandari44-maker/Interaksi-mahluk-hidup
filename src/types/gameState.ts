import type { ConceptTag } from '../config/gameConfig';

export interface AnswerRecord {
  questionId: string;
  levelId: number;
  concept: ConceptTag;
  prompt: string;
  studentAnswer: string;
  correctAnswer: string;
  explanation: string;
  isCorrect: boolean;
  pointsEarned: number;
  hintsUsed: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 0 to 3
  bestScore: number;
  correctCount: number;
  totalCount: number;
}

export interface LeaderboardEntry {
  studentName: string;
  studentClass: string;
  score: number;
  starsTotal: number;
  dateIso: string;
}

export interface GameState {
  studentName: string;
  studentClass: string;
  started: boolean;
  currentLevelIndex: number; // 0..4
  unlockedLevelIndex: number; // 0..4
  score: number;
  streak: number;
  maxStreak: number;
  badges: string[]; // badge ids
  levelResults: Record<number, LevelProgress>;
  history: AnswerRecord[];
  finishedAllLevels: boolean;
}
