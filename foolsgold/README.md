# Fool's Gold

First-person jewelry shop business game with a story. Chapter 1 (12 days), then free play. No build step: serve this folder.

- `js/rules.js` money, customers, haggling (no drawing), `js/story.js` story, clues, calls, `js/lines.js` small talk
- `js/world.js` street and shop, `js/people.js` characters, `js/hands.js` minigames and loupe, `js/ui.js` panels, `js/main.js` loop
- Tests: `node test/sim.mjs` (money pacing), `node test/hands-sim.mjs` (minigame difficulty), and `python3 -m http.server 8123` + `sh test/all.sh` (a bot plays the chapter in a browser, needs Playwright)
- `video/`: trailer filmed in the game world. `video/film.cjs` makes frames, `video/sound.py` makes the sound, ffmpeg joins them
- Saves are in localStorage under `fools-gold-v1`. Story choices for chapter 2 are in `flags`: `albaEnd`, `guess`, `back`, `j1`, `j2`, and `clues`.
