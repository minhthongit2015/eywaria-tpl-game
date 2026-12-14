import type { Component } from 'solid-js';
import { Countdown, HudLayer, HudRegion, ScoreReadout } from '@eywaria-libs/ui-library';
import { ObjectiveTracker } from '@eywaria-libs/ui-prebuilt/patterns/game';
import type { GameSession } from '@eywaria-tpl-game/core';

export interface RunHudProps {
  session: GameSession;
}

/**
 * The heads-up display.
 *
 * Every surface here is a public Eywaria UI export reading `props.session` —
 * nothing holds a clock or a counter of its own, which is what keeps the HUD
 * from drifting out of sync with the run under a backgrounded tab.
 */
export const RunHud: Component<RunHudProps> = (props) => {
  const matched = () => props.session.targets.filter((target) => target.matched).length;

  return (
    <HudLayer label="Run HUD">
      <HudRegion anchor="top-left">
        <ObjectiveTracker
          title="Objectives"
          objectives={[
            {
              id: 'match',
              title: props.session.prompt,
              state: matched() === props.session.targets.length ? 'complete' : 'active',
              progress: matched(),
              target: props.session.targets.length,
              pinned: true,
            },
          ]}
        />
      </HudRegion>

      <HudRegion anchor="top-center" align="center">
        <Countdown
          valueMs={props.session.timeRemainingMs}
          label={props.session.title}
          ariaLabel="Time remaining"
        />
      </HudRegion>

      <HudRegion anchor="top-right" align="end">
        <ScoreReadout
          value={props.session.score}
          label={`Score · combo ${props.session.combo}x`}
          ariaLabel="Score"
          size="lg"
          showDelta
        />
      </HudRegion>
    </HudLayer>
  );
};
