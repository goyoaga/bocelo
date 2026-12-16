# Drawvoco — Product specification

## Purpose
Immediate browser whiteboard for meetings: open, draw, share. Free, no account, backend, telemetry or external runtime services.

## Architecture
Static HTML/CSS/JavaScript modules with a native SVG scene and original local icon catalog. Browser localStorage with separate production and preview keys. Static GitHub Pages deployment; assets fingerprinted by commit. Main is production; pre/prototype is the test environment.

## Release scope
Inline text entry and editing with three sizes (14/18/28 px), two local font families and multiline text; drawing and selection, panning, shape and stroke controls, eraser, undo/redo, 40 searchable symbols across five categories, responsive mobile library, zoom buttons and two-finger pinch zoom, editable JSON import/export and SVG download.

Selected rectangles rotate in 45° steps; Shift constrains rectangle drawing to a square. Legacy diamonds remain readable but are no longer a toolbar tool. Original Drawvoco mark and favicon are embedded locally.

Marquee selection includes fully enclosed objects, supports simultaneous movement and deletion (Delete key), and Escape clears selection. Fill selection automatically enables fill; transparency toggle preserves the previous color. Compatible selected shapes can be filled together. These actions support undo/redo; selection itself is not a persistent group.

Stroke color updates live for new drawings and individually selected existing objects, with a single undo entry per picker session.

Seven preset colors (red, green, blue, yellow, orange, black and white) complement custom stroke and fill pickers. Rectangles support square or rounded corners (radius up to 12 canvas units, constrained by dimensions); existing drawings default to square corners.

Stroke style is selected directly with three visual buttons (solid, dashed and dotted), replacing the native dropdown. Accessible labels and pressed state reflect the current object or drawing defaults.

## Acceptance
Owner validated mobile library layout, zoom buttons and pinch zoom in PRE. Before future releases, test mouse and touch drawing, selection, movement, library insertion, undo/redo, storage, import/export, and layout across browsers. No claim of unexecuted tests. Object resizing and individual SVG path editing are outside the current release.
