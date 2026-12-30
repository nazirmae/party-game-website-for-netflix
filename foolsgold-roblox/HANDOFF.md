# Fool's Gold for Roblox: where this stands

A Roblox version of the web game in `../foolsgold`: you run your dad's jewelry shop, make and sell pieces, haggle, spot fakes, pay a debt and find out who framed him. Chapter 1 is complete, with 10 shop levels and 13 upgrades. Up to 6 players per server, each with their own shop.

**It has never been opened in Roblox Studio.** It was only tested with a home-made stand-in for Roblox (see Tests). Trying it in Studio is the first thing to do.

## Open it
1. Open `FoolsGold.rbxl` in Roblox Studio and press Play (F5).
2. Saving only works after the game is published (it can stay private). To save while testing in Studio, also turn on Game Settings > Security > Enable Studio Access to API Services.

## What the owner asked for
- Work without asking for permission, but **do not spend money** (no Robux, no paid tools, no more Netlify deploys).
- It must feel good on PC and phone. Complaints about the web version: walls that break up, the graphics, the controls and the gameplay on PC.
- Style: like Schedule 1 and shop management games, with a good story and an incremental feel.

## Check these first in Studio
- Errors in the Output window, on the server and on the player's side.
- The E prompts: `Main.client` turns them on and off for each player. Every prompt starts turned on.
- Window sizes and scrolling (`Ui.luau` uses a UIScale), on PC and with the phone emulator.
- The loupe: a ViewportFrame inside a round CanvasGroup (`Hands.luau`).
- Sounds: they use files that come with Roblox (`rbxasset://sounds/...`). A missing one is just silent. There is no music.
- Light by day and by night, and the camera inside the shop.
- Speed on a phone.

## Files
- `src/shared`: `Rules` (money, customers, levels, upgrades), `Lines` (small talk), `Pieces` (3D jewelry), `People` (characters and how they walk).
- `src/server`: `Main` (gives out shops, saves, time), `Game` (a player's day and every place in the shop), `Story` (chapter 1).
- `src/client`: `Main` (screen info, prompts, customers, policeman, light), `Screens` (all windows), `Hands` (melt, hammer, set, polish, loupe), `Ui` (buttons, windows, sounds).
- `build/world.luau` makes the street and the shops. `build/build.luau` makes `FoolsGold.rbxl`.

Building again replaces `FoolsGold.rbxl`, so changes made in Studio are lost unless they are also made in `src` or `build`. If you go on in Studio, treat the .rbxl as the real one from then on.

## Tests
Free tool: `cargo install --locked lune`. Then `LUNE=lune test/all.sh`.
- `test/bot`: 60 fast runs of the rules and the story, and one of 60 days.
- `test/play [days] [seed] [pictures folder] [width] [height]`: runs the real server and player scripts from the .rbxl on `test/mock.luau`, with a bot that presses the real buttons. It also checks property names, saving, coming back and starting over. It can't check looks, physics, touch, real walking or real network speed. The bot jumps from place to place.

## Not made yet
Chapter 2, music, and an icon and pictures for the game page.
