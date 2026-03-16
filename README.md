# GLB Morph Editor

This project is a work in progress GLB model viewer and morph target editor built with Vite, React, and Three.js.

## Status

- WIP: features and file support are still evolving
- Includes a default sample GLB for local testing
- Supports reading morph target ranges from GLB `extras` metadata when present
- Includes SMPL-based human body examples such as `SMPL_MALE_full.glb`

## Local Development

Prerequisite: Node.js

1. Install dependencies with `npm install`
2. Start the dev server with `npm run dev`

## Useful Scripts

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run generate:default-model`

## Notes

- The sample human body models in this repo are based on SMPL.
- The app includes a debug panel for inspecting detected morph targets, mesh dictionaries, and load logs.
