# Project Status

- Date: 2026-12-22
- Phase: 1 - Tactical combat prototype
- Repository: https://github.com/Piezod/world-at-war-frontlines
- Production URL: https://world-at-war-frontlines.pages.dev
- Previous deployment URL: https://217e83ba.world-at-war-frontlines.pages.dev
- Cloudflare Pages: native Git integration connected to `Piezod/world-at-war-frontlines`; build `npm run build`, output `dist`, production branch `main`, automatic previews for all other branches.

## Completed
- Independent GitHub repository created.
- Vite, React, TypeScript, Babylon.js, Zustand, Zod, Vitest, Playwright, and lint tooling initialized.
- Pure battle simulation with fixed-timestep movement and automatic targeting.
- Four-unit initial army composition represented on both factions.
- Desktop/mobile-capable 3D battlefield with selection and movement.
- Unit status panel, tactical pause, and replay result state.
- Unit and end-to-end test scaffolding.
- TypeScript, lint, unit tests, production build, and desktop/mobile Playwright smoke tests pass locally.

## In Progress
- Cloudflare Pages now deploys directly from GitHub; keep GitHub Actions for CI and avoid duplicate deploy jobs.
- Visual verification and end-to-end browser tests.
- The visual/gameplay revision adds a geographic campaign map, procedural battlefield,
  composite units, selection, movement orders, grid navigation and simple combat effects.
  Campaign progress is in memory only. Preview deployment of this revision is pending verification.
- Local validation: typecheck, lint, production build and 9 unit tests passed; Playwright
  completed the map → battle → map flow in desktop and emulated mobile Chromium.
  Screenshots were reviewed; further visual work is required.

## Known Limitations
- German unit catalog currently reuses generic initial definitions and needs faction-specific data.
- Cover, navigation, armor, fog of war, and formations are not implemented.
- Models are Babylon primitives, not licensed historical assets.
- The new composite models and vegetation remain visibly stylized placeholders; the requested
  audiovisual quality is not yet reached. Infantry animation, effects, and terrain detail are basic.
- No line-of-sight or cover rules, campaign persistence, true historical borders, or distinct German unit catalog.
- Natural Earth boundaries are modern, not a reconstruction of 1944. All cities currently use the same battlefield.
- Movement navigation uses a coarse grid; physics collisions and polished pathfinding are still missing.

## Next
- Replace stylized procedural assets with detailed commercially licensed models and animations.
- Add cover, line of sight, distinct unit behavior, richer combat effects and persistent campaigns.
- Re-run desktop/mobile battle and map-transition tests and review screenshots before deployment.
