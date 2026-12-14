import { createSignal, onCleanup, onMount, type Component } from 'solid-js';
import { Stack } from '@eywaria-libs/ui-library';
import { GameShell } from '@eywaria-libs/ui-prebuilt/layouts/game';
import { GameMenuScreen, GameResultScreen } from '@eywaria-libs/ui-prebuilt/templates/game';
import { gameCoreAPI } from '@eywaria-tpl-game/core';
import { createStage } from '../canvas/createStage.js';
import { STAGE_HEIGHT, STAGE_WIDTH, targetAt } from '../canvas/drawSession.js';
import { RunHud } from './RunHud.jsx';
import { AccountEntry } from '../account/index.js';

/**
 * The application frame.
 *
 * It owns three things and nothing else: the canvas it draws on, the input it
 * collects, and the phase screens it shows. The run belongs to `gameCoreAPI`.
 */
export const GameRoot: Component = () => {
  const [session, setSession] = createSignal(gameCoreAPI.getSession());
  const [selectedTargetId, setSelectedTargetId] = createSignal(gameCoreAPI.getSelectedTargetId());

  let canvas: HTMLCanvasElement | undefined;

  const syncFromCore = () => {
    setSession({ ...gameCoreAPI.getSession() });
    setSelectedTargetId(gameCoreAPI.getSelectedTargetId());
  };

  // The core publishes; this component only mirrors. Subscribing rather than
  // polling is what keeps the HUD and the canvas showing the same tick.
  onMount(() => {
    onCleanup(gameCoreAPI.subscribe(syncFromCore));
  });

  // The stage drives the clock and the drawing. The rules advance by the time
  // they are handed, never by reading one themselves.
  onMount(() => {
    if (!canvas) return;
    const stage = createStage({ canvas, core: gameCoreAPI });
    onCleanup(() => stage.dispose());
  });

  const handleCanvasClick = (event: MouseEvent) => {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * STAGE_WIDTH) / rect.width;
    const y = ((event.clientY - rect.top) * STAGE_HEIGHT) / rect.height;
    gameCoreAPI.selectTarget(targetAt(gameCoreAPI.getSession(), x, y));
  };

  const phase = () => {
    if (session().phase !== 'playing') return 'ended' as const;
    return 'playing' as const;
  };

  const stateDescription = () =>
    `${session().prompt} Score ${session().score}, combo ${session().combo}. ` +
    `${session().targets.filter((target) => !target.matched).length} words left, ` +
    `${Math.ceil(session().timeRemainingMs / 1000)} seconds remaining.`;

  const answerMenu = () => (
    <GameMenuScreen
      title="Pick the meaning"
      subtitle={session().targets.find((target) => target.id === selectedTargetId())?.word}
      items={session().choices.map((choice, index) => ({
        id: choice,
        label: choice,
        primary: index === 0,
      }))}
      onSelect={(item) => gameCoreAPI.answer(item.id)}
    />
  );

  const resultScreen = () => (
    <GameResultScreen
      outcome={session().phase === 'won' ? 'victory' : 'defeat'}
      score={session().score}
      summary={session().phase === 'won' ? 'Every word matched.' : 'The clock got there first.'}
      stats={[
        {
          id: 'matched',
          label: 'Matched',
          value: session().targets.filter((target) => target.matched).length,
        },
        { id: 'combo', label: 'Best combo', value: `${session().combo}x` },
      ]}
      actions={[{ id: 'again', label: 'Run again', primary: true }]}
      onAction={() => gameCoreAPI.startLesson()}
    />
  );

  const overlay = () => {
    if (session().phase !== 'playing') return resultScreen();
    if (selectedTargetId() !== null) return answerMenu();
    return undefined;
  };

  return (
    <GameShell
      header={
        <Stack direction="row" justifyContent="flex-end" sx={{ px: 1, py: 0.5 }}>
          <AccountEntry />
        </Stack>
      }
      phase={selectedTargetId() !== null && session().phase === 'playing' ? 'paused' : phase()}
      fit="contain"
      aspectRatio={STAGE_WIDTH / STAGE_HEIGHT}
      label={`${session().title} playfield`}
      stateDescription={stateDescription()}
      renderSurface={
        // The stage's ratio is the box's, stated here: the backing store
        // `createStage` sizes is not, and must not feed back into the layout.
        <canvas
          ref={(element) => (canvas = element)}
          style={{
            display: 'block',
            width: '100%',
            'aspect-ratio': `${STAGE_WIDTH} / ${STAGE_HEIGHT}`,
          }}
          onClick={handleCanvasClick}
        />
      }
      overlay={overlay()}
      overlayLabel={session().phase === 'playing' ? 'Answer' : 'Run result'}
      hud={<RunHud session={session()} />}
    />
  );
};
