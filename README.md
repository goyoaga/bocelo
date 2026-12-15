<p align="center">
  <img src="public/drawvoco.svg" width="72" alt="Drawvoco logo">
</p>

<h1 align="center">Drawvoco</h1>
<p align="center"><strong>Open. Draw. Share.</strong><br>by bytehive lab</p>

[![Open Drawvoco](https://img.shields.io/badge/Open-Drawvoco-57C4E5)](https://goyoaga.github.io/drawvoco/) ![License](https://img.shields.io/badge/license-MIT-blue) ![Access](https://img.shields.io/badge/access-free-brightgreen) ![Status](https://img.shields.io/badge/status-public%20preview-orange)

**[Launch Drawvoco →](https://goyoaga.github.io/drawvoco/)**

Drawvoco is a free, local-first browser whiteboard for meetings, technical discussions and everyday visual communication. Open it from a bookmark, draw your idea and download the result to share with your team.

## Features

- Infinite canvas with shapes, arrows, text and freehand drawing.
- Image import, zoom, undo and redo.
- 30 built-in editable technical symbols for infrastructure, applications, data, communication and project management.
- Automatic local saving of the current drawing and personal library using IndexedDB.
- Direct PNG download, SVG export and editable drawing files.
- Light and dark themes, Spanish and English interface.
- Responsive layout, circular color swatches and a dedicated brand identity.
- No account, subscription or application backend.

## Privacy and storage

Drawings are designed to stay in browser storage. Download an editable copy for backups or to move between devices. Clearing site data, private browsing or closing a tab before a pending save finishes may result in lost changes. The public preview is still undergoing browser and network-request validation.

## Development

React, TypeScript and Vite. Static hosting with GitHub Pages.

Requires Node.js 22 and npm.

```bash
npm install
npm run dev
```

Open the local address displayed by Vite.

```bash
npm run typecheck
npm run build
npm run preview
```

- `dev`: development and testing.
- `main`: approved public releases.
- GitHub Actions validates builds and deploys approved changes on `main`.

## Status

Version 0.1 — public preview. Core editor, technical library, local persistence and exports are implemented. Desktop/mobile functional testing, visual refinements and privacy verification remain in progress.

## License

[MIT](LICENSE). Third-party copyright and license notices are retained in [THIRD_PARTY_NOTICES.txt](public/THIRD_PARTY_NOTICES.txt).

---

Made by **bytehive lab**.
