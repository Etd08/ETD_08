# Don't Click Anything — ETD Experiment № 004
Plain HTML, CSS and JavaScript. No build step, no backend.

## Run / deploy
Open `index.html`, or put this folder in your repo (e.g. `ETD_08/dont-click-anything/`) and use GitHub Pages.

## Files
- `data/events.js`: all 80 events and their dialogue (edit text here)
- `data/achievements.js`: achievement list
- `js/core.js` save, sound, UI helpers; `engine.js` event types; `mini-games.js`; `control-room.js`; `endings.js`; `main.js` menu and Easter eggs

## Secrets (spoilers)
Click the experiment number x3, the star x3, the background x7; type `etd`; do nothing for 30 s.
Loop ending: find any 3 secrets, open the Control Room (Act 4 or 5), run `remember`, then press the final button.
New Game+: unlocks after all three endings.

## Simplifications from the brief
- Events unlock in order (row N after row N-1); choices, secrets and puzzles change dialogue and endings.
- Art is CSS and emoji; sounds are generated in code, so there is no `assets/` folder.
- Fonts load from Google Fonts with system fallbacks.
- Mid-event progress (e.g. round 2 of memory) restarts after a reload.
