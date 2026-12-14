export type GamePhase = 'playing' | 'won' | 'lost';

export interface LessonTarget {
  id: string;
  word: string;
  answer: string;
}

export interface GameLesson {
  id: string;
  title: string;
  prompt: string;
  durationMs: number;
  targets: LessonTarget[];
  distractors: string[];
}

export interface WordTarget extends LessonTarget {
  x: number;
  y: number;
  matched: boolean;
}

export interface GameSession {
  lessonId: string;
  title: string;
  prompt: string;
  phase: GamePhase;
  score: number;
  combo: number;
  timeRemainingMs: number;
  choices: string[];
  targets: WordTarget[];
}
