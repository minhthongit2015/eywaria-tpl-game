import type { Component } from 'solid-js';
import { Route, Router } from '@solidjs/router';
import { AppProvider } from '@eywaria-libs/ui-prebuilt/infrastructure';
import { AccountPagesRoute } from '@eywaria-libs/ui-integrations/account-menu';
import { AccountRouterRoot } from '../account/index.js';
import { GameRoot } from './GameRoot.jsx';

/**
 * The theme and the two places this game has: the game at `/`, and the shared account pages under
 * `/account/*` (sign-in, register, forgot and reset password, verify email, confirm email change, profile,
 * provider return), which draw their own full-page layout in this theme. A mailed link or a provider
 * return lands here, on the game, never on a not-found page.
 *
 * Opening the account pages leaves the game's route, which disposes the stage: the run's clock is the
 * stage's, so it stops, and the same run carries on when the player comes back.
 *
 * The router's `root` (`AccountRouterRoot`) tells the account mount where the router is, on every route.
 */
export const AppRoot: Component = () => (
  <AppProvider colorMode="dark">
    <Router root={AccountRouterRoot}>
      <Route path="/" component={GameRoot} />
      <Route path="/account/*" component={AccountPagesRoute} />
    </Router>
  </AppProvider>
);
