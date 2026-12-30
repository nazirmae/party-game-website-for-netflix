# Fool's Gold for Roblox: where this stands

A Roblox version of the web game in `../foolsgold` (first-person jewelry shop, Chapter 1). Not playable yet: the server start script and all the client screens are missing.

## What the owner asked for
- Make the game on Roblox. Work without asking for permission, but **do not spend money** (no Robux, no paid tools, no more Netlify deploys).
- It must feel good on PC and phone. Complaints about the web version: walls that break up, the graphics, the controls and the gameplay on PC.
- Style: like Schedule 1 and shop management games, with a good story and an incremental feel.

## Done
- `src/shared/Rules.luau`: money rules, customers, haggling, 10 shop levels, 13 upgrades.
- `src/shared/Lines.luau`: small talk.
- `src/server/Game.luau`: one player's day and every place in the shop. It talks to the player only through `env` (see below).
- `src/server/Story.luau`: the whole story of chapter 1.
- `test/bot.luau`: plays the rules and story without Roblox. 60 runs reach the ending with no errors.
- `build/world.luau`, `build/build.luau`: build the street and 6 shops into `FoolsGold.rbxl`. Never opened in Studio and never looked at, so check positions, overlaps and lighting.

## Missing
1. `src/server/Main.server.luau`: give each player a shop (`Owner` attribute, name sign), save with DataStore (never overwrite a save that failed to load), call `Game:tick`, check ownership when a prompt is used, and provide `env`.
2. `src/client/`: all screens, the hands-on games (melt, hammer, set, polish), walking customers, the policeman at night, Teo, the goal arrow, day and night light, prompts turned on only in the player's own shop.
3. 3D models of the jewelry in the cases (`Slot1`..`Slot18`) and the loupe view. People models.
4. Tests in Roblox Studio on PC and phone.

## env, the link between Game and the player
- `ask(kind, data)` waits for an answer. Kinds: say, choose, haggle, inspect, craft, bench, cases, books, chucho, safe, keypad, letter, notebook, dayend, news, ending. `test/bot.luau` shows the answer each one expects; nil closes it.
- Do not wait: `toast(text, style)`, `sfx(name)`, `fade(text)`, `line(list)`, `look(id)`, `pop(amount)`, `level(n, title, text)`, `chase(on)`, `push()` (send state), `shop()` (refresh sign and upgrades), `home()`, `save()`, `done()` (close screens).
- The client must call `Game:caught(ran)` through the server when the policeman catches the player.

## Tools
Free: `cargo install --locked lune`. From this folder: `lune run test/bot 60` and `lune run build/build`.
