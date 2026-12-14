import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { gameCoreAPI } from '@eywaria-tpl-game/core';
import {
  gameEywarianAPI,
  gameEywarianDef,
  gameEywarianRuntimeSummary,
} from '@eywaria-tpl-game/eywarian';

describe('gameEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(gameEywarianDef.id).toBe(eywarianId(gameEywarianRuntimeSummary.id));
    expect(gameEywarianDef.info.name).toBeTruthy();
    expect(gameEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(gameEywarianDef.api).toBe(gameEywarianAPI);
    expect(gameEywarianAPI.core.ping()).toBe('pong');
  });

  it('should drive the same run the renderer draws, not a copy of it', () => {
    expect(gameEywarianAPI.core.getSession()).toBe(gameCoreAPI.getSession());

    gameEywarianAPI.core.startLesson();

    expect(gameEywarianAPI.core.getSession()).toBe(gameCoreAPI.getSession());
  });
});
