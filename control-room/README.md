# ETD Experiment 002 — The Control Room

A browser game in plain HTML, CSS and JavaScript. No build step, backend or login.

## Run
Open `index.html`, or run `python -m http.server` in this folder and visit http://localhost:8000.

## Publish on GitHub Pages
Put the contents of this folder in your repository (or a subfolder), commit, then enable Pages under Settings → Pages. All paths are relative.

## Layout
- `js/data/` controls, combinations, missions, logs, events
- `js/engine/` save system, simulation, C.O.R.E.
- `js/ui/` monitors and sound
- `js/main.js` interface, Master Control, endings
- `tests/logic.test.js` run with `node tests/logic.test.js`

## Controls
Keys 1–6 switch departments. Tab and arrow keys operate every control.

Fonts load from Google Fonts; system fonts are used if that fails. The facility pauses while a panel is open.

Sound is off by default. Turn it on with the Sound button at the top.
