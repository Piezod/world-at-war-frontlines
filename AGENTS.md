# Agent Guide

## Objective
Build an extensible, browser-based WWII tactical strategy game. The simulation must remain independent from Babylon.js and React.

## Architecture
- `src/core/simulation`: deterministic, fixed-timestep battle logic.
- `src/battle`: React integration and Babylon.js rendering.
- `src/core/simulation/unitCatalog.ts`: static unit definitions.
- `src/persistence` is reserved for versioned local saves.
- `src/campaign` is reserved for strategic map and campaign state.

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
Use future `src/campaign/cities` and `src/core/simulation/factions` modules; do not embed historical or faction data in rendering components.

## Constraints
- Do not alter simulation rules without tests.
- Do not use Babylon.js types in `src/core/simulation`.
- Use fixed timesteps; render only interpolates/presents state.
- Do not commit secrets or credentials.
- Keep `main` buildable and deployed.

## Deployment
GitHub Actions builds and deploys through Cloudflare Pages. Do not configure two production deployment systems.
