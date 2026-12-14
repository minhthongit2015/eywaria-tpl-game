# Web Game Template

A browser game with **no scene engine** — no Phaser, no Babylon.js — scaffolded as a five-package
Eywarian workspace. It draws with the 2D context, on the container's shared canvas layer and game
clock.

```
pnpm install
pnpm dev        # http://localhost:4230
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
```

## Where this variant sits in the family

| Template | Renderer | Reach for it when |
| --- | --- | --- |
| `web/game/default` (this one) | The 2D canvas context, drawn by one pure function | The rules are the hard part and the drawing is shapes |
| `web/game/2d` | Phaser | Sprites, atlases, physics, and a scene graph earn a lib |
| `web/game/3d` | Babylon.js | The scene is three-dimensional |

All three share the same package shape and the same rule: **the rules are not in the renderer.**

## The one structural decision

`@eywaria-tpl-game/core` owns the run — `createGameSession`, `submitAnswer`, `tickSession` are pure
functions over plain data, and `GameCoreService` is the single instance that holds the current one.
It reads no clock and no DOM: `tick(deltaMs)` is handed the elapsed time by whoever is driving the
frame, which is what lets the suite in `packages/test` drive real rules with no browser at all.

`packages/app/src/canvas/drawSession.ts` is the entire renderer: one pure function from a session to
pixels. Delete it and the run still runs.

`packages/app/src/canvas/createStage.ts` runs the two together, and writes no frame loop of its own.
It is built from the layers every canvas and game in the container shares:

| Layer | What the game gets from it |
| --- | --- |
| `createFixedStep` (`@eywaria-libs/game-engine/clock`) | The rules advance in whole steps at a fixed rate, whatever the screen refreshes at — a game that grows physics here behaves the same at 60, 120 or 144 Hz |
| `createCanvasSurface` (`@eywaria-libs/matrix-engine/canvas`) | A backing store that follows the canvas's box at a capped pixel ratio, and an opaque, low-latency context — `drawSession` paints every pixel, so it may be |
| `createRenderLoop` (`@eywaria-libs/matrix-engine/canvas`) | The stage is drawn only when what `drawSession` reads changed, and the loop rests when the run ends and while the page is hidden or the canvas scrolled away |

So a step that only moves the timer draws nothing. When you change what `drawSession` reads, change
the `changed` check in `createStage` with it; when you draw something that moves every frame, make
`changed` say so. The rules and the measurements behind each layer are in
`libraries/matrix-engine/technical-docs/architecture/canvas-layer.md` in the Pandora container.

Everything around the canvas — the shell, the HUD, the menu and result screens, the theme — comes
from `@eywaria-libs/ui-library` and `@eywaria-libs/ui-prebuilt`. There is no local stylesheet:
`AppProvider` brings `CssBaseline` and the theme with it, and `GameShell` publishes a live text
description of the canvas, which is the only accessible state an opaque `<canvas>` ever has.

## Packages

| Package | Owns |
| --- | --- |
| `app` | Vite entry, the canvas renderer, input, and the SolidJS shell over the run |
| `core` | The rules, the lesson fixtures, and the single exported `gameCoreAPI` instance |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package.

## Where to start editing

1. `packages/core/src/game/fixtures.ts` — lessons are data; add one.
2. `packages/core/src/game/session.ts` — the rules. Change these and the tests tell you what broke.
3. `packages/app/src/canvas/drawSession.ts` — swap shapes for sprites. Nothing else has to know,
   unless it starts reading something new: then `createStage`'s `changed` check reads it too.
4. `packages/app/src/ui/RunHud.tsx` — the HUD composition.

## Accounts

Several accounts can be signed in at once, through the shared account kit and nothing written here.
`AccountsRoot` (`packages/app/src/account`) mounts the shared `MultiAccountApp` around the game (`sessionRequired={false}`: the accounts and the menu's context, no gate); the shell
header's `AccountEntry` is the account menu (Profile, Sign out, Switch, Add account) for someone with an
account in this browser and a Sign in link for everyone else, so the game plays the same with no account
and no server. The sign-in, register, forgot and reset password, verify email, confirm email change,
profile and provider-return pages are drawn by the kit at `/account/*` (`AppRoot` renders `AccountPagesRoute` on it beside the game's route, and `AccountRouterRoot` tells the mount where the router is), and a sign-in returns to where it started. Opening the account pages leaves the game's route and disposes the stage, whose clock is the run's, so the run stops and carries on where it was when the player comes back.
`account-access.json` records why the game never waits for a session.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is an **app** eywarian: an
application people use. It holds no key — a bundle is not a place a secret can live — and reaches
the system only through a person who signs in to it, never further than that person. Its eywarian
id is the id its definition declares (`eywarian:<id>`), and it is the `clientId` its sign-in names.

It is declared in `eywaria.registration.json` at this project's root, with the origins its dev
server is reached at — set `eywarianId` to its definition's id and the origins to its ports when you
rename it. A native app (Capacitor, Tauri) lists its webview's origins; one with no browser origin
lists none.

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url>` signed in with your own key, or
  register it on the console's Eywarians page.

A sign-in from an origin it does not list is refused `EYWARIAN_ORIGIN_REFUSED`.

**Who can register: `"users": "owner-reach"`.** The manifest entry admits only the accounts its owner can reach: a person who registers on their own is refused at sign-in, and the sign-in and register pages ask the server whether registration is open for this app's `clientId`, so they show no Register link and the register form says it is closed. That is the right start for an app still being built, and nobody can sign up to it by accident. To let anyone create an account, set `"users": "any"` on the entry and run the `apply` above; the Register link, the form and the social "create account" buttons then appear with no change to the code.

## Users, permissions and data from Eywaria

Eywaria is its user system; it writes none of it. Every call is decided as the signed-in person AND
this app's layer, and the server refuses whatever they do not hold — so hiding a control the person
lacks (in a SolidJS app, `useCaller()` and `useEywarianAccess(id)` from
`@eywaria/eywaria-client-solidjs`) is a convenience, not the protection. Its tables come from its store:
`(await eywaria.store()).table(name, spec)` is the signed-in person's own; data every user shares
is in the app's, `eywaria.store({ for: 'app' })`. People see their access on every eywarian at the Eywaria console's
`/account/access`. The guide, with worked examples:
`eywaria/technical-docs/best-practices/eywarian-authoring.md` in the Pandora container.
