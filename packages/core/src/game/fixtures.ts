import type { GameLesson } from './types.js';

export const defaultGameLesson: GameLesson = {
  id: 'travel-basics',
  title: 'Travel Basics',
  prompt: 'Choose the Vietnamese meaning for each English word.',
  durationMs: 90000,
  targets: [
    { id: 'ticket', word: 'ticket', answer: 've' },
    { id: 'station', word: 'station', answer: 'nha ga' },
    { id: 'luggage', word: 'luggage', answer: 'hanh ly' },
    { id: 'passport', word: 'passport', answer: 'ho chieu' },
  ],
  distractors: ['khach san', 'ban do', 'cua hang'],
};

export const gameLessons: GameLesson[] = [defaultGameLesson];
