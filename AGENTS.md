# Agent Guide

## Objective
Build an extensible, browser-based WWII tactical strategy game. The simulation must remain independent from Babylon.js and React.

## Architecture
- `src/core/simulation`: headless fixed-step battle logic and grid navigation. Determinism is not yet verified.
- `src/battle`: React integration, procedural scenery and unit models.
- `src/core/simulation/unitCatalog.ts`: static unit definitions.
- `src/persistence` is reserved for versioned local saves.
- `src/campaign`: city coordinates, route graph and the strategic map. Campaign progress is currently in memory only.
- `docs/ASSET_LICENSES.md`: sources and licenses for external assets.

## Commands
- `npm ci`
- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`
- `npm run test:e2e`
- `npm run dev`

## Adding Units
Add a `UnitDefinition` to `unitCatalog.ts`. Keep category-specific behavior generic in ECS-style systems. Add unit tests for movement, combat, and resources.

## Adding Cities or Factions
Add cities and symmetric route connections to `src/campaign/cities.ts`; do not embed city data in rendering components. Faction-specific definitions remain to be implemented.

## Constraints
- Do not alter simulation rules without tests.
- Do not use Babylon.js types in `src/core/simulation`.
- Use fixed timesteps; do not put combat rules in the renderer. Interpolated rendering remains to be implemented.
- Do not commit secrets or credentials.
- Keep `main` buildable and deployed.

## Deployment
The existing Cloudflare Pages project uses Direct Upload. GitHub Actions currently
validates changes but does not deploy them. Do not publish the visual revision
until its acceptance criteria are met or configure duplicate deployment systems.
