import { defaultGameLesson, gameLessons } from './game/fixtures.js';
import { createGameSession, submitAnswer, tickSession } from './game/session.js';
import type { GameLesson, GameSession } from './game/types.js';
import type { GameCoreAPI, GameRuntimeSnapshot } from './GameCoreAPI.js';

/**
 * The one owner of a run.
 *
 * Selection lives here rather than in the renderer because "which target is
 * being answered" is a rule of the game, not a piece of view state: the same
 * question has to be answerable by a remote caller through the Eywarian API.
 */
export class GameCoreService implements GameCoreAPI {
  readonly #bootedAt: string;
  readonly #listeners = new Set<(session: GameSession) => void>();
  #session: GameSession;
  #selectedTargetId: string | null = null;

  constructor(bootedAt: string = new Date().toISOString()) {
    this.#bootedAt = bootedAt;
    this.#session = createGameSession(defaultGameLesson);
  }

  ping(): string {
    return 'pong';
  }

  listLessons(): readonly GameLesson[] {
    return gameLessons;
  }

  getSession(): GameSession {
    return this.#session;
  }

  getSelectedTargetId(): string | null {
    return this.#selectedTargetId;
  }

  startLesson(lessonId?: string): GameSession {
    const lesson = gameLessons.find((entry) => entry.id === lessonId) ?? defaultGameLesson;
    this.#selectedTargetId = null;
    return this.#publish(createGameSession(lesson));
  }

  selectTarget(targetId: string | null): GameSession {
    const target = this.#session.targets.find((entry) => entry.id === targetId);
    this.#selectedTargetId = target && !target.matched ? target.id : null;
    return this.#publish(this.#session);
  }

  answer(choice: string): GameSession {
    const targetId = this.#selectedTargetId;
    if (targetId === null) return this.#session;
    this.#selectedTargetId = null;
    return this.#publish(submitAnswer(this.#session, targetId, choice));
  }

  tick(deltaMs: number): GameSession {
    const next = tickSession(this.#session, deltaMs);
    return next === this.#session ? this.#session : this.#publish(next);
  }

  subscribe(listener: (session: GameSession) => void): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  getRuntimeSnapshot(): GameRuntimeSnapshot {
    return {
      lessonCount: gameLessons.length,
      firstLesson: defaultGameLesson.title,
      bootedAt: this.#bootedAt,
    };
  }

  #publish(session: GameSession): GameSession {
    this.#session = session;
    for (const listener of this.#listeners) listener(session);
    return session;
  }
}

/**
 * The one instance the whole app shares. A second one would let the canvas, the
 * HUD, and the Eywaria server each watch a different run.
 */
export const gameCoreAPI: GameCoreAPI = new GameCoreService();
