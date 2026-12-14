import type { GameLesson, GameSession } from './game/types.js';

/** What the app reports about itself when the Eywaria server asks. */
export interface GameRuntimeSnapshot {
  lessonCount: number;
  firstLesson: string;
  bootedAt: string;
}

/**
 * Every renderer-independent capability this game owns, as one contract.
 *
 * The browser entry reaches the run only through the exported instance of this
 * interface, and the Eywarian API exposes that same instance under its `core`
 * branch — so a remotely driven run and a locally played one are the same run.
 */
export interface GameCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  listLessons(): readonly GameLesson[];
  /** @eywariaEffect read */
  getSession(): GameSession;
  /** @eywariaEffect read */
  getSelectedTargetId(): string | null;
  startLesson(lessonId?: string): GameSession;
  selectTarget(targetId: string | null): GameSession;
  answer(choice: string): GameSession;
  tick(deltaMs: number): GameSession;
  /** Registers a listener for every session change. Returns its exact remover. */
  subscribe(listener: (session: GameSession) => void): () => void;
  /** @eywariaEffect read */
  getRuntimeSnapshot(): GameRuntimeSnapshot;
}
