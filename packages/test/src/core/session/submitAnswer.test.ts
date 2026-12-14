import { describe, expect, it } from 'vitest';
import { createGameSession, defaultGameLesson, submitAnswer } from '@eywaria-tpl-game/core';

const fixedRandom = () => 0.5;
const first = defaultGameLesson.targets[0]!;
const second = defaultGameLesson.targets[1]!;

describe('submitAnswer', () => {
  it('should match a target and grow the combo when the answer is right', () => {
    const session = createGameSession(defaultGameLesson, fixedRandom);

    const next = submitAnswer(session, first.id, first.answer);

    expect(next.targets.find((target) => target.id === first.id)?.matched).toBe(true);
    expect(next.combo).toBe(2);
    expect(next.score).toBe(100);
  });

  it('should reset the combo and dock points when the answer is wrong', () => {
    const session = createGameSession(defaultGameLesson, fixedRandom);

    const next = submitAnswer(session, first.id, second.answer);

    expect(next.targets.find((target) => target.id === first.id)?.matched).toBe(false);
    expect(next.combo).toBe(1);
    expect(next.score).toBe(0);
  });

  it('should end the run as won once every target is matched', () => {
    let session = createGameSession(defaultGameLesson, fixedRandom);
    for (const target of defaultGameLesson.targets) {
      session = submitAnswer(session, target.id, target.answer);
    }

    expect(session.phase).toBe('won');
  });

  it('should ignore answers once the run is over', () => {
    let session = createGameSession(defaultGameLesson, fixedRandom);
    for (const target of defaultGameLesson.targets) {
      session = submitAnswer(session, target.id, target.answer);
    }

    expect(submitAnswer(session, first.id, first.answer)).toBe(session);
  });
});
