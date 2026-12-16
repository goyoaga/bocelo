# Drawvoco

**Open. Draw. Share.** — by bytehive lab

[Open Drawvoco](https://goyoaga.github.io/drawvoco/) · [Preview environment](https://goyoaga.github.io/drawvoco/pre/) · [MIT license](LICENSE)

A free, lightweight browser whiteboard for meetings, technical discussions and everyday visual communication. No account, backend or external runtime dependencies.

## Features

- Native SVG canvas: rectangles, ellipses, arrows, lines, freehand drawing and text.
- Inline canvas text entry and editing, three font sizes (14/18/28 px), two local font families (system sans serif and Georgia), and multiline text.
- 40 original SVG symbols in five searchable categories; click to insert or drag on desktop.
- Selection, movement, stroke color, width, style, shape fill and eraser. Selected rectangles rotate in 45° steps; hold Shift while drawing to create a square. Previously saved diamonds remain supported.
- Marquee multi-selection, simultaneous movement, object count, Delete to remove selected objects and Escape to deselect.
- Live shape fill, transparent-fill toggle with previous-color restoration, and simultaneous fill of selected compatible shapes.
- Seven preset stroke and fill colors alongside custom color pickers; rectangular shapes support square or rounded corners.
- Zoom buttons, 100% reset, canvas panning and two-finger pinch zoom on touch devices.
- Undo and redo, automatic local saving, editable JSON import/export and SVG download.
- Compact responsive interface in Spanish.

## Privacy and storage

Drawings are saved in browser localStorage. PRO and PRE use separate storage keys. Export editable JSON for backups or to transfer drawings between environments. Clearing browser data can remove saved drawings. Earlier drawing formats are not automatically migrated. No telemetry or remote runtime services are included in the editor.

## Development

Plain HTML, CSS and JavaScript modules; no package installation or bundler needed.

```bash
python -m http.server 8000
```

Open http://localhost:8000 from the repository root. Node.js 22 can check JavaScript syntax with `node --input-type=module --check < editor.js` and the same command for catalog.js.

- `main`: approved production application.
- `pre`: isolated test environment (source in prototype/).
- GitHub Actions checks and publishes static files with versioned asset names. The PRE deployment is pinned to an approved commit.

## Status

Version 1.6 — preset color palettes and rectangular corner styles. The owner validated mobile library layout, zoom buttons and pinch zoom in PRE. Full cross-browser regression testing remains pending.

## License

[MIT](LICENSE). Made by **bytehive lab**.
