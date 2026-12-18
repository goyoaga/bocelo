# Drawvoco — Product specification

## Purpose
Immediate browser whiteboard for meetings: open, draw, share. Free, no account or application backend. The editor is local-first and independent of external runtime services; production includes opt-in-by-owner GoatCounter pageview analytics.

## Architecture
Static HTML/CSS/JavaScript modules with a native SVG scene and original local icon catalog. Browser localStorage with separate production and preview keys. Static GitHub Pages deployment; assets fingerprinted by commit. Main is production; pre/prototype is the test environment.

## Release scope
Inline text entry and editing with three sizes (14/18/28 px), two local font families and multiline text; drawing and selection, panning, shape and stroke controls, eraser, undo/redo, 40 searchable symbols across five categories, responsive mobile library, zoom buttons and two-finger pinch zoom, editable JSON import/export and SVG download.

Selected objects rotate freely using the canvas handle; Shift snaps rotation to 15° increments. Shift constrains rectangle drawing to a square. Legacy diamonds remain readable but are no longer a toolbar tool. Original Drawvoco mark and favicon are embedded locally.

Marquee selection includes fully enclosed objects, supports simultaneous movement and deletion (Delete key), and Escape clears selection. Fill selection automatically enables fill; transparency toggle preserves the previous color. Compatible selected shapes can be filled together. These actions support undo/redo; selection itself is not a persistent group.

Stroke color updates live for new drawings and individually selected existing objects, with a single undo entry per picker session.

Seven preset colors (red, green, blue, yellow, orange, black and white) complement custom stroke and fill pickers. Rectangles support square or rounded corners (radius up to 12 canvas units, constrained by dimensions); existing drawings default to square corners.

Stroke style is selected directly with three visual buttons (solid, dashed and dotted), replacing the native dropdown. Accessible labels and pressed state reflect the current object or drawing defaults.

## Release 1.8
Keyboard copy/paste uses a session-local deep-copy clipboard with fresh object IDs and a single history entry per paste. Ctrl/Cmd+Z and redo shortcuts share button history. Direct manipulation supports resize and rotation of individual and multiple selections, with endpoint controls for lines/arrows. Panel closed on initial load; palette icon toggles contextual properties, compact mobile layout, custom color wheels, three stroke widths (2/4/6), width-aware dash patterns, visual corners and typography. Initial defaults: black, no fill, width 2, solid, square corners. Logo only in toolbar; export icon and label. Preserve legacy object geometry and production storage key; optional textScale extends editable JSON. PRE contains no analytics.

## Release 1.8.1
Separate panel collapse from deletion in single and multiple selection. Chevron closes properties without clearing selection or modifying scene/history; explicit trash button labeled Eliminar objeto(s) deletes selection. Palette toggle remains non-destructive.

## Release 1.8.2
Selecting a drawing tool closes the properties panel and resets creation defaults to black, transparent fill, width 2, solid line and square corners. Explicit creation styling applies to the next completed drawing only; editing an existing object preserves its properties independently. The panel does not reopen when a selection becomes available again. No geometry changes.

## Release 1.8.3
Native fullscreen toggle between palette and export. Detect standard or WebKit support; hide on unsupported browsers. Fullscreen change events synchronize icon, accessible label and pressed state, including browser-initiated exit. No scene, history, zoom or storage changes. Actual browser compatibility testing remains pending.

## Analytics (PRO 1.7.1)
Owner supplied the new Boceló GoatCounter endpoint https://bocelo.goatcounter.com/count on 2026-12-18, replacing the former Drawvoco site. Load https://gc.zgo.at/count.js asynchronously in production index.html only. PRE stays untracked. No custom events, drawing content or identifiers are sent by the editor. Maintain the production script during future promotions; analytics failure must not block editing. README discloses analytics.

## Acceptance
Owner validated mobile library layout, zoom buttons and pinch zoom in PRE. Before future releases, test mouse and touch drawing, selection, movement, library insertion, undo/redo, storage, import/export, and layout across browsers. No claim of unexecuted tests. Individual SVG path editing is outside the current release. Real-device regression testing of the 1.8 geometry and panel changes remains pending.
