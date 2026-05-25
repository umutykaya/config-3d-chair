# Prompt: Simplest 3D Product Configurator Clone

## Role
You are a senior front-end engineer. You write minimal, working code — no over-engineering.

## Goal
Build the **simplest possible** self-contained 3D product configurator as a single `index.html` file (or a minimal Vite + TypeScript project if needed).

Replicate the core UX of https://3d.veay.net:
- A 3D model rendered in the browser (use **Three.js** via CDN or npm).
- The user can **orbit / rotate** the model with mouse drag.
- A side panel with **color / material options** the user can click.
- Clicking an option **changes the material** of the selected mesh on the model in real time.
- Use this GLTF model: https://3d.veay.net/ — the customizable mesh is named "wheelchair".

## Constraints
- **No backend** — everything runs in the browser.
- Use a **free GLTF sample model** (e.g., the official Three.js `DamagiHelmet.glb` or `chair.glb` from Sketchfab CC0).
- Use **Three.js + GLTFLoader + OrbitControls** only — no React, no Vue, no heavy frameworks.
- Keep the total code under **300 lines**.
- No TypeScript required — plain ES modules is fine.
- Colors / material options must be defined in a **single config object** at the top of the JS file so they are easy to change.
- Style the UI with minimal inline CSS or a `<style>` block — no external CSS frameworks.

## Output Format
Output **one file**: `index.html`.

Structure:
```
index.html
  └── <style>   — minimal layout (canvas left, panel right)
  └── <canvas>  — Three.js renders here
  └── <div id="panel"> — color swatches generated from config
  └── <script type="module">
        const CONFIG = { ... }   ← only thing to edit for customization
        // Three.js scene setup
        // GLTFLoader — load model
        // OrbitControls
        // Panel render — generate swatches from CONFIG
        // onClick — swap material color/texture
```

## What NOT to include
- No build step, no `package.json`, no TypeScript.
- No animations beyond orbit.
- No price calculator, no AR, no screenshots — keep it MVP.
- No comments explaining Three.js basics; only comments for non-obvious logic.

## Definition of Done
1. Open `index.html` in a browser (or `npx serve .`).
2. A 3D model appears centered on screen.
3. Dragging rotates it smoothly.
4. Clicking a color swatch changes the model's material color instantly.
5. The CONFIG object at the top is the **only thing** that needs editing to swap the model or change color options.