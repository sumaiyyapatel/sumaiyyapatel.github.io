# Sumaiyya Mahinn — 3D Room Portfolio

An interactive portfolio set inside a 3D room, built with plain [three.js](https://threejs.org) and Vite (no framework). Its look and copy follow [sumaiyya.in](https://sumaiyya.in): same tokens, fonts (Teko, DM Sans, Fragment Mono, Shantell Sans), yellow pill nav, ink-shadow cards and lamp-driven dark mode.

- Click the glowing pins, the objects themselves, or the top navigation to fly the camera to an object and open its section.
- Click the floor lamp (or the moon button) to switch dark mode; the choice is remembered.
- Works on mobile (bottom-sheet panel), respects `prefers-reduced-motion`, and falls back to a plain page if WebGL is unavailable.

## Develop

```bash
npm install
npm run dev
```

## Build & deploy

```bash
npm run build
npm run deploy   # publishes dist/ to the gh-pages branch
```

## Where things live

| File | What it holds |
| --- | --- |
| `src/data.js` | All portfolio text (mirrors sumaiyya.in), plus `HOTSPOTS`: which mesh in `room.glb` opens which section and the camera angle for it |
| `src/main.js` | Scene, lighting, day/night themes, camera moves, picking |
| `src/ui.js` | Panel, pins, nav, loader, no-WebGL fallback |
| `src/style.css` | All styling (theme tokens at the top) |
| `public/models/room.glb` | The room model (Draco-compressed) |
| `public/draco/` | Draco decoder copied from `three/examples/jsm/libs/draco/gltf` |

To add a section, add it to `SECTIONS`, add a `HOTSPOTS` entry pointing at a mesh name from the model, and add a renderer case in `renderSectionBody` (`src/ui.js`).
