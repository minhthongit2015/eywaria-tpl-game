import { describe, expect, it } from 'vitest';
import { createGameSession, defaultGameLesson } from '@eywaria-tpl-game/core';

/** A fixed source, so the shuffle is a decision the test controls. */
const fixedRandom = () => 0.5;

describe('createGameSession', () => {
  it('should place every lesson target unmatched on the playfield', () => {
    const session = createGameSession(defaultGameLesson, fixedRandom);

    expect(session.targets).toHaveLength(defaultGameLesson.targets.length);
    expect(session.targets.every((target) => !target.matched)).toBe(true);
    expect(session.phase).toBe('playing');
    expect(session.score).toBe(0);
    expect(session.timeRemainingMs).toBe(defaultGameLesson.durationMs);
  });

  it('should offer at most six choices drawn from the answers and distractors', () => {
    const session = createGameSession(defaultGameLesson, fixedRandom);
    const allowed = new Set([
      ...defaultGameLesson.targets.map((target) => target.answer),
      ...defaultGameLesson.distractors,
    ]);

    expect(session.choices.length).toBeLessThanOrEqual(6);
    for (const choice of session.choices) expect(allowed.has(choice)).toBe(true);
  });

  it('should be reproducible for a given random source', () => {
    expect(createGameSession(defaultGameLesson, fixedRandom)).toEqual(
      createGameSession(defaultGameLesson, fixedRandom),
    );
  });
});
