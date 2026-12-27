// The shelf: every game, how it looks on the menu, and the picker that swaps games without anybody joining again.
import { t, list } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { minds } from "./art.js"; import { fleetCard } from "./pirates-art.js"; import { haunted } from "./hunt-art.js"; import { courtCard } from "./court-art.js"; import { saidCard } from "./said-art.js"; import { apagonCard } from "./apagon-art.js"; import { garageCard } from "./garage-art.js"; import { arena } from "./last-art.js"; import { trio } from "./heist-art.js"; import { fibber } from "./tale-art.js"; import { globe } from "./debt-art.js"; import { ball } from "./cast.js"; import { SOLO } from "./site.js";
export const SHELF = [
  { id: "farsante", min: 3, max: 10, color: "#7a45cf", art: ball, skin: "masked" },
  { id: "heist", min: 2, color: "#22b573", art: trio, skin: "sneaky" }, { id: "brain", min: 3, color: "#ffd23f", art: minds, skin: "pinky" }, { id: "last", min: 2, color: "#ff8552", art: arena, skin: "tidal" },
  { id: "tale", min: 3, color: "#ff8fc4", art: fibber, skin: "fibby" }, { id: "debt", min: 2, max: 6, color: "#e8b33c", art: globe, skin: "debty" },
  { id: "pirates", min: 2, color: "#4aa8ff", art: fleetCard }, { id: "carnage", min: 3, color: "#6d5ce8", art: haunted },
  { id: "court", min: 2, color: "#d9764a", art: courtCard }, { id: "said", min: 2, max: 10, color: "#2cc4c0", art: saidCard, skin: "saidy" },
  { id: "garage", min: 2, color: "#e5574f", art: garageCard, skin: "garry" },
  { id: "apagon", min: 3, color: "#f2b84b", art: apagonCard, skin: "aparty" },
];
export const shelf = (id) => SHELF.find((g) => g.id === id);
// Colours that belong to one game: the page wears them only while that game is on.
export function dress(id = SOLO) { const c = document.documentElement.classList; for (const g of SHELF) if (g.skin) c.toggle(g.skin, g.id === id); }
export const card = (g, note = "", attr = "") => `<button class="card g-${g.id}" data-game="${g.id}" style="--bg:${g.color}" ${attr}><div class="art">${g.art()}</div><h2>${t(g.id)}</h2><p>${t(g.id + "_d")}</p><small>${note || t("players", { a: g.min, b: g.max ?? 8 })}</small></button>`;
// One crown per game won, kept for as long as the room lives. Reloading a podium never counts it twice.
export function crown(G, ids) { if (G.crowned === G.game) return; G.crowned = G.game; G.wins = { ...G.wins }; for (const id of ids) G.wins[id] = (G.wins[id] ?? 0) + 1; }
export const crowns = (G, id) => (G.wins?.[id] ? `<em class="won3">👑${G.wins[id]}</em>` : "");
export const swapButton = () => (SOLO ? "" : `<button class="btn" data-swap>🎮 ${t("swap")}</button>`);
export function openPicker(app, G, now, go) {
  $(".picker", app)?.remove(); const from = document.activeElement, people = G.players.filter((p) => !p.bot), won = people.filter((p) => G.wins?.[p.id]).sort((a, b) => G.wins[b.id] - G.wins[a.id]);
  app.insertAdjacentHTML("beforeend", `<div class="picker" role="dialog" aria-modal="true" aria-label="${t("swap")}"><header><h1>${t("swap_h")}</h1><p>${t("swap_d")}</p>${won.length ? `<div class="tonight" aria-label="${t("tonight")}">${won.slice(0, 5).map((p) => `<span style="--c:${COLORS[p.col]}">👑${G.wins[p.id]} ${esc(p.name)}</span>`).join("")}</div>` : ""}<button class="btn" data-close>${t("back")}</button></header>
    <div class="cards">${SHELF.map((g) => card(g, g.id === now ? t("this_one") : people.length < g.min ? t(g.min - people.length > 1 ? "missing" : "missing1", { n: g.min - people.length }) : "", g.id === now ? 'aria-current="true"' : "")).join("")}</div></div>`);
  const box = $(".picker", app), close = () => { box.remove(); from?.isConnected && from.focus(); };
  $("[data-close]", box).onclick = close; box.onkeydown = (e) => e.key === "Escape" && close(); $("[data-game]", box).focus({ preventScroll: true });
  $$("[data-game]", box).forEach((b) => (b.onclick = () => { if (b.dataset.game === now) return close(); $$("button", box).forEach((x) => (x.disabled = true)); go(b.dataset.game); }));
}
// What travels to the next game: the same room, the same people, the same crowns.
export const luggage = (room, G) => ({ ...room, game: null, seed: { game: G.game + 1, gone: G.gone, wins: G.wins ?? {} } });
