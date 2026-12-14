/**
 * The account surface of this game: several accounts at once (`AccountsRoot`, the shared
 * `MultiAccountApp` with no session required), the router's root that tells the mount where the router is
 * (`AccountRouterRoot`), the shared account pages under `/account/*` (`AccountPagesRoute`)
 * and the header's account entry (`AccountEntry`). All of it is the shared kit -
 * `@eywaria/eywaria-client-solidjs` and `@eywaria-libs/ui-integrations` - wired to this game's id and
 * tenant; none of it is a flow of its own.
 */
export { AccountEntry } from './AccountEntry.js';
export { AccountRouterRoot } from './AccountRouterRoot.js';
export { AccountsRoot } from './AccountsRoot.js';
