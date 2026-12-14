import { render } from 'solid-js/web';
import { AccountsRoot } from './account/index.js';
import { AppRoot } from './ui/AppRoot.jsx';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app root element.');

/**
 * Registering with Eywaria is optional for playing.
 *
 * The game is fully playable offline; the connection adds remote control and
 * telemetry. The accounts provider is the one place a client is opened - one
 * per signed-in account of this browser, each with this game's definition
 * registered - and it is not awaited before the first paint, because a player
 * who cannot reach the server should still get a run.
 */
render(
  () => (
    <AccountsRoot>
      <AppRoot />
    </AccountsRoot>
  ),
  root,
);
