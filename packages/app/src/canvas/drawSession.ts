import type { GameSession } from '@eywaria-tpl-game/core';

/**
 * Geometry the core places targets in, in stage units. `createStage` scales them to
 * the canvas's backing store, whatever size the box and the screen give it.
 */
export const STAGE_WIDTH = 960;
export const STAGE_HEIGHT = 540;

const TARGET_RADIUS = 50;
const SELECTED_TARGET_RADIUS = 58;

/**
 * The whole renderer: one pure function from a session to pixels.
 *
 * This template deliberately has no game engine — it draws with the 2D context
 * directly, which is the right starting point for a game whose rules are a few
 * pure functions. Reach for `web/game/2d` (Phaser) or `web/game/3d`
 * (Babylon.js) when the drawing itself becomes the hard part.
 *
 * It paints every pixel of the stage, which is what lets `createStage` ask for an
 * opaque canvas; a renderer that leaves any of it transparent has to say so there.
 * It reads only the targets and the selection, which is what `createStage` checks
 * before drawing again.
 */
export function drawSession(
  context: CanvasRenderingContext2D,
  session: GameSession,
  selectedTargetId: string | null,
): void {
  context.fillStyle = '#101418';
  context.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  context.strokeStyle = '#26323f';
  context.lineWidth = 2;
  for (let x = 80; x < STAGE_WIDTH; x += 120) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, STAGE_HEIGHT);
    context.stroke();
  }

  for (const target of session.targets) {
    if (target.matched) continue;
    const selected = selectedTargetId === target.id;
    context.beginPath();
    context.arc(
      target.x,
      target.y,
      selected ? SELECTED_TARGET_RADIUS : TARGET_RADIUS,
      0,
      Math.PI * 2,
    );
    context.fillStyle = selected ? '#ffd166' : '#45d483';
    context.fill();
    context.fillStyle = '#101418';
    context.font = '700 24px Inter, system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(target.word, target.x, target.y);
  }
}

/** Which target, if any, a click at canvas coordinates lands on. */
export function targetAt(session: GameSession, x: number, y: number): string | null {
  const hit = session.targets.find(
    (target) => !target.matched && Math.hypot(target.x - x, target.y - y) < TARGET_RADIUS + 4,
  );
  return hit?.id ?? null;
}
