import { describe, expect, it } from 'vitest';
import { createGameSession, defaultGameLesson, tickSession } from '@eywaria-tpl-game/core';

const fixedRandom = () => 0.5;

describe('tickSession', () => {
  it('should spend the elapsed time it is handed and never read a clock itself', () => {
    const session = createGameSession(defaultGameLesson, fixedRandom);

    const next = tickSession(session, 1500);

    expect(next.timeRemainingMs).toBe(defaultGameLesson.durationMs - 1500);
    expect(next.phase).toBe('playing');
  });

  it('should lose the run when the clock reaches zero, and clamp there', () => {
    const session = createGameSession(defaultGameLesson, fixedRandom);

    const next = tickSession(session, defaultGameLesson.durationMs + 5000);

    expect(next.timeRemainingMs).toBe(0);
    expect(next.phase).toBe('lost');
  });

  it('should leave a finished run untouched', () => {
    const finished = tickSession(
      createGameSession(defaultGameLesson, fixedRandom),
      defaultGameLesson.durationMs,
    );

    expect(tickSession(finished, 1000)).toBe(finished);
  });
});
