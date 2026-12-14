// The narrow subpath, not the package root: the root index reaches the agent
// and tool runtimes, which drag the MCP SDK and its Node-only dependencies
// into a browser bundle that never runs any of them - and the build fails on
// `child_process` rather than on anything this app wrote.
import { defineEywarian } from '@eywaria/eywarian-core/define';
import { gameEywarianAPI, type GameEywarianAPI } from './GameEywarianAPI.js';
import { describeEcosystem } from './ecosystemDemo.js';
import { setEcosystem } from './gameEywarianEcosystem.js';

export interface GameEywarianPrivateFields {
  bootedAt: string;
  templateId: string;
}

const bootedAt = new Date().toISOString();

export const gameEywarianRuntimeSummary = {
  id: 'eywaria-tpl-game',
  name: 'Word Runner',
  description: 'Browser-first vocabulary game with UI-free game rules and a canvas renderer.',
} as const;

export const gameEywarianDef = defineEywarian<GameEywarianPrivateFields, GameEywarianAPI>({
  id: gameEywarianRuntimeSummary.id,
  info: {
    name: gameEywarianRuntimeSummary.name,
    description: gameEywarianRuntimeSummary.description,
  },
  privateFields: {
    bootedAt,
    templateId: gameEywarianRuntimeSummary.id,
  },
  api: gameEywarianAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser. This app registers itself through its client, so the runtime that resolves the entity is
    the server, across LiteRPC — and a context cannot make that trip: `entityMap` is a `Map`,
    which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so the activation fails
    rather than handing over a context that only looks right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('gameEywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return {
        type: 'text',
        data: `${gameEywarianRuntimeSummary.id} received task: ${task.id}`,
      };
    },
  },
});
