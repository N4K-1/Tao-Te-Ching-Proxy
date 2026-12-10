![flamingtext-com-183534362.png](../../blob/main/assets/flamingtext_com-183534362.png)

<div align="center">

![version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FN4K-1%2FTao-Te-Ching-Proxy%2Fmain%2Fpackage.json&query=%24.version&label=version&color=orange)
![license](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FN4K-1%2FTao-Te-Ching-Proxy%2Fmain%2Fpackage.json&query=%24.license&label=license)
![packageManager](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FN4K-1%2FTao-Te-Ching-Proxy%2Fmain%2Fpackage.json&query=%24.packageManager&label=packageManager)

</div>

##

Tao Te Ching is a browser-style web app built on the [Scramjet](https://https://github.com/MercuryWorkshop/scramjet) proxy. It uses a tabbed browser with games and other tools. The project lives in the Scramjet monorepo and uses its browser-side rewriting and transport packages to load remote websites inside the app.

## What’s in the app

- A tab bar and address bar with browser history.
- Games, currently fetching from Tung Tung Proxy (Apps, Chat, Settings, etc still in development)
- Proxy browsing using Scramjet, with selectable network transports and a configurable Wisp server URL.

The interface is implemented in TypeScript and TSX with Vite and Dreamland. The demo package is in [`packages/demo`](packages/demo); Scramjet’s proxy engine and related packages are in `packages/core`, `packages/controller`, and the other workspace packages.

## Requirements

- Node.js (a current LTS release is recommended)
- pnpm 10
- Rust and the WebAssembly build tools listed below when rebuilding the Scramjet rewriter

The rewriter build uses `rustup`, `wasm-bindgen`, Binaryen’s `wasm-opt`, and the [Scramjet wasm-snip fork](https://github.com/r58Playz/wasm-snip). Install those tools and make them available on `PATH` before rebuilding the WebAssembly rewriter.

## Run locally

From the repository root:

```sh
pnpm install
pnpm dev
```

Open <http://localhost:4141>. The development command starts the demo’s Vite server, a Wisp WebSocket server, and an RSS endpoint, and watches/builds the Scramjet packages with Rspack. Vite also provides the autocomplete endpoint during development.

The default local ports are:

| Service | Port | Purpose |
| --- | ---: | --- |
| Demo | `4141` | Tao Te Ching web app |
| Wisp | `4142` | WebSocket transport for proxied requests |
| RSS | `4143` | News feed endpoint used on the home page |

Set `DEMO_PORT`, `WISP_PORT`, or `RSS_PORT` to change the corresponding development port. To use a remote Wisp server, set `VITE_WISP_URL` to its WebSocket URL (for example, `wss://proxy.example/ws`). The home page’s weather and news features also make requests to external services, so those features need network access.

## Build

To rebuild the rewriter’s WebAssembly output, then build the Scramjet packages:

```sh
cd packages/core
pnpm rewriter:build
cd ../..
pnpm exec rspack build --mode production
```

Build Tao Te Ching demo’s static site with:

```sh
pnpm --filter @mercuryworkshop/scramjet-demo build
```

Vite writes the static output to `packages/demo/dist`. The demo build expects the Scramjet and controller distribution files to be available in the workspace dependencies; run the Rspack package build first when those outputs are missing or stale. Serve the resulting directory from a web server configured for the deployment environment. The local Wisp and RSS services started by `pnpm dev` are development services, production deployments need reachable equivalents and appropriate URLs/configuration.

## Project layout

| Path | Contents |
| --- | --- |
| `packages/demo/src/App.tsx` | Browser shell, tabs, address bar |
| `packages/demo/src/pages/` | Home, games, settings, and other app pages |
| `packages/demo/public/` | Static assets and service worker |
| `packages/core/` | Scramjet rewriting engine and WebAssembly rewriter |
| `packages/controller/` | Browser integration and proxy controller |
| `devserver.ts` | Local Vite, Wisp, and RSS development services |
| `rspack.config.ts` | Workspace package build configuration |

## Notes

- Proxying websites depends on the configured transport and server. Some sites may not work because of their own security policies, authentication flows, or media/network requirements.
- The development Wisp server permits loopback and private IP addresses for local development. Do not expose that development server to untrusted networks without reviewing its configuration.
- The root package uses the `AGPL-3.0-only` license. See the package manifests for the individual workspace packages’ metadata.
- Under `AGPL-3.0-only` of the original [Scramjet](https://https://github.com/MercuryWorkshop/scramjet), changes are required to be stated, so changes from the original Scramjet repo is in `CHANGELOG.md`.

## Things Under Construction
- Working on hosting games locally instead of from Tung Tung.
- Bypassing school blocking extensions so that this website can actually be used.
- Working on other pages that are in the site. Right now they are currently fillers.
