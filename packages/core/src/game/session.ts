import type { GameLesson, GamePhase, GameSession, WordTarget } from './types.js';

/** Source of the shuffle order. Injectable so the rules stay testable. */
export type RandomSource = () => number;

export function createGameSession(
  lesson: GameLesson,
  random: RandomSource = Math.random,
): GameSession {
  const targets = lesson.targets.map<WordTarget>((target, index) => ({
    ...target,
    x: 180 + index * 190,
    y: 160 + (index % 2) * 180,
    matched: false,
  }));

  return {
    lessonId: lesson.id,
    title: lesson.title,
    prompt: lesson.prompt,
    phase: 'playing',
    score: 0,
    combo: 1,
    timeRemainingMs: lesson.durationMs,
    choices: shuffle(
      [...lesson.targets.map((target) => target.answer), ...lesson.distractors],
      random,
    ).slice(0, 6),
    targets,
  };
}

export function submitAnswer(session: GameSession, targetId: string, answer: string): GameSession {
  if (session.phase !== 'playing') return session;

  let matched = false;
  const targets = session.targets.map((target) => {
    if (target.id !== targetId || target.matched) return target;
    matched = target.answer === answer;
    return matched ? { ...target, matched: true } : target;
  });

  const allMatched = targets.every((target) => target.matched);
  const phase: GamePhase = allMatched ? 'won' : session.phase;

  return {
    ...session,
    targets,
    phase,
    combo: matched ? session.combo + 1 : 1,
    score: matched ? session.score + 100 * session.combo : Math.max(0, session.score - 25),
  };
}

export function tickSession(session: GameSession, deltaMs: number): GameSession {
  if (session.phase !== 'playing') return session;

  const timeRemainingMs = Math.max(0, session.timeRemainingMs - deltaMs);
  return {
    ...session,
    phase: timeRemainingMs === 0 ? 'lost' : session.phase,
    timeRemainingMs,
  };
}

function shuffle<T>(items: T[], random: RandomSource): T[] {
  return items
    .map((item) => ({ item, sort: random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}
