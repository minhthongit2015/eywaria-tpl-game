import { materializeAPI } from '@eywaria/eywaria-core/communication/api';
import { gameCoreAPI, type GameCoreAPI } from '@eywaria-tpl-game/core';

/**
 * The contract this game exposes to the Eywaria ecosystem through `eywarian.api`.
 *
 * Core-owned capabilities live on the short `core` branch and are the *same*
 * instance the renderer drives — the proxy wraps it rather than reimplementing
 * it, so a server-driven answer and a clicked one land on one run.
 */
export interface GameEywarianAPI {
  core: GameCoreAPI;
}

/*
  materializeAPI, not APIProxy.wrap: this definition is registered across LiteRPC, whose walk reads
  a value's own enumerable properties only. A class instance keeps
  its methods on a prototype, so `APIProxy.wrap` publishes an api that arrives empty — it registers,
  resolves, and offers nothing, with nothing reporting it. See `eywaria/technical-docs/architecture/
  live-objects-over-literpc.md`.
*/
export const gameEywarianAPI = materializeAPI<GameEywarianAPI>({
  core: gameCoreAPI,
});
