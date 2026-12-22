# ADR-0001: Split Simulation and Rendering

## Context
The project must support desktop, mobile, future multiplayer, automated balance testing, and a replaceable 3D renderer.

## Decision
Battle state and updates are implemented in `src/core/simulation` using plain TypeScript types and fixed-timestep functions. React and Babylon.js may present state but must not own combat rules.

## Alternatives
- Babylon.js entities as authoritative state: rejected because it prevents headless testing and future determinism.
- A monolithic React component: rejected because it couples UI, simulation, and assets.

## Consequences
The simulation can run without DOM or Babylon.js. Rendering and persistence can evolve independently; determinism still requires seeded random systems and command replay tests.
