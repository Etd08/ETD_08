# Computer from Earth_404 (version 2)

A browser mystery game played inside a fictional VICTRACK laptop. HTML, CSS and vanilla JavaScript. No backend.

## Run
- Double-click `index.html`, or in VS Code right-click it and choose *Open with Live Server*.

## Deploy to GitHub Pages
1. Put the contents of this folder (with `index.html` at the top) in a repository and push.
2. On GitHub: Settings → Pages → Source: *Deploy from a branch* → `main`, `/ (root)` → Save.
3. Wait a minute or two, then open the address shown on that page.

## Structure
    index.html
    css/    main, boot (intro/boot/login), desktop, windows, applications, ending
    js/     storage, audio, notifications, window-manager, puzzle-engine, explorer,
            browser, terminal, apps, shell (desktop/taskbar/Start), boot, ending, main
    data/   files (all documents), sites, puzzles (all answers), genesis
    assets/fonts/   Inter (licence included)

Data is in `.js` files, not `.json`, so the game also works when opened directly from disk.
Pictures are SVG and sounds are generated in code, so there are no image or audio files.

## Save system
One LocalStorage key, `computerFromEarth404.v2`, with a version number. Reset removes only that key.
Reload: short boot, then where you were (login screen if not logged in). Reset or New Game: intro note again.
Saves are separate for each address (local copy and GitHub Pages do not share).

## Checklist (automated run in headless Chromium)
- [x] Intro, boot, 95% to 100% in about 10 s, login, wrong passkey, User Info
- [x] Every desktop app opens; Start menu; Unknown.exe locked, then unlocked
- [x] Explorer lock, hidden files, search; Properties; Recycle Bin restore
- [x] Browser pages and access-ID page; terminal commands; audio and video files
- [x] Notes and progress survive reload; reset leaves other LocalStorage keys
- [x] Ending: glitch at 15, two flickers, stop at 2, HACKED 3 s, deletion 9 s, input blocked, THE END, New Game
- [x] No console errors or failed file requests

## Not tested / limitations
- Actual sound, Firefox, Safari, a real tablet, GitHub Pages itself, fullscreen.
- Settings sliders, window dragging and resizing were not re-tested in this version.
- Likely much shorter than "several hours": probably around 1 to 2, not measured with a real player.
- Fewer source files than the suggested structure. No email application.
- Answers are readable in the source code, as in any game without a server.

---

## Spoilers: solution
1. Login: `Atrox2099`.
2. Personal folder: `Lumen` (Downloads/note_to_self, then Properties of Pictures/first_flight.img).
3. Research folder: `07022147` (journal_2147, news article on the grid, calendar picture).
4. Terminal: `decrypt genesis_note.enc concord` (run from anywhere).
5. `mount sanctum 3142` (count the pulses in beacon_test.aud).
6. `authenticate unknown.exe HOPE1101` (first letters in transmission_final; date of IMG_last).
7. Open Unknown.exe, then in the Terminal: `Destroy_Main_Core`.

Optional: restore id_badge.txt and sign in to research.404 with `ERA-3318`.
