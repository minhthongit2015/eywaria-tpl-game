import { createFixedStep } from '@eywaria-libs/game-engine/clock';
import { createCanvasSurface, createRenderLoop } from '@eywaria-libs/matrix-engine/canvas';
import type { GameCoreAPI, GameSession } from '@eywaria-tpl-game/core';
import { STAGE_HEIGHT, STAGE_WIDTH, drawSession } from './drawSession.js';

/**
 * Steps of the rules a second. The run here is a countdown, and one step a frame
 * on a 60 Hz screen publishes one session a frame; a game that grows physics on
 * this template raises it (120 is the clock's own default).
 */
const STEPS_PER_SECOND = 60;

/** The longest real time one frame hands the rules: a stall does not eat the clock. */
const MAX_FRAME_SECONDS = 1 / 15;

export interface StageHandle {
  /** Stops the loop and lets go of the canvas's observers. */
  dispose(): void;
}

export interface CreateStageOptions {
  canvas: HTMLCanvasElement;
  core: GameCoreAPI;
}

/**
 * Runs the stage: the clock that advances the rules and the canvas they are drawn
 * on, on the container's shared layers rather than a hand-written frame pump.
 *
 * - The rules advance in whole fixed steps (`createFixedStep`), so what the run
 *   does is the same at 60, 120 or 144 Hz.
 * - The canvas's backing store follows its box at a capped pixel ratio, and its
 *   context is opaque and low-latency, since `drawSession` paints every pixel
 *   (`createCanvasSurface`).
 * - The stage is drawn only when what `drawSession` reads changed - the targets,
 *   the selection, the size - so a step that only moves the timer draws nothing;
 *   the loop rests when the run is over and while the page is hidden or the
 *   canvas scrolled away, and whatever the core publishes wakes it
 *   (`createRenderLoop`).
 *
 * The rules stay the core's: this reads the session and hands it time, nothing more.
 */
export function createStage({ canvas, core }: CreateStageOptions): StageHandle {
  const clock = createFixedStep({ rate: STEPS_PER_SECOND });
  let drawnTargets: GameSession['targets'] | undefined;
  let drawnSelection: string | null = null;
  let resized = true;
  // The core publishes on every step it takes for the loop; only a publish from
  // outside it - a new lesson, a click, a remote caller - has a resting loop to wake.
  let stepping = false;

  const loop = createRenderLoop({
    frame: (_now, seconds) => {
      stepping = true;
      try {
        clock.advance(seconds, (dt) => core.tick(dt * 1000));
      } finally {
        stepping = false;
      }
    },
    changed: () =>
      resized ||
      core.getSession().targets !== drawnTargets ||
      core.getSelectedTargetId() !== drawnSelection,
    draw: () => {
      const context = surface.context;
      if (!context) return;
      const session = core.getSession();
      const selection = core.getSelectedTargetId();
      // Stage units to the backing store, whatever its ratio and size.
      context.setTransform(canvas.width / STAGE_WIDTH, 0, 0, canvas.height / STAGE_HEIGHT, 0, 0);
      drawSession(context, session, selection);
      drawnTargets = session.targets;
      drawnSelection = selection;
      resized = false;
    },
    moving: () => core.getSession().phase === 'playing',
    pauseWhenOffscreen: canvas,
    maxFrameSeconds: MAX_FRAME_SECONDS,
  });

  // Resizing the backing store clears it: draw again on the next frame.
  const surface = createCanvasSurface(canvas, {
    opaque: true,
    onResize: () => {
      resized = true;
      loop.wake();
    },
  });

  const unsubscribe = core.subscribe(() => {
    if (!stepping) loop.wake();
  });
  loop.start();

  return {
    dispose() {
      unsubscribe();
      loop.dispose();
      surface.dispose();
    },
  };
}
