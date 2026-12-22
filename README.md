# World at War: Frontlines

A desktop and mobile browser tactical WWII strategy prototype built with TypeScript, Vite, React, Babylon.js, Zustand, Zod, and Vitest.

## Development

```powershell
npm ci
npm run dev
```

## Validation

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

## Controls
- Select an available city on the campaign map, then deploy.
- Left click or tap: select a friendly unit; click or tap the ground to move it.
- Drag a unit to order movement; drag empty terrain to pan the camera.
- Right click: move the selected unit.
- Mouse wheel or pinch: camera zoom; WASD pans the camera.
- Space or the on-screen button: tactical pause.
- Return to the campaign map after a result. Captured cities unlock adjacent routes;
  progress currently lasts only for the open session.

## Repository
https://github.com/Piezod/world-at-war-frontlines

## Cloudflare
The existing `world-at-war-frontlines` Cloudflare Pages project uses Direct
Upload. GitHub Actions does not currently deploy it. The visual revision is not
ready for production; review its documented limitations before deployment.
