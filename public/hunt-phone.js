// The Carnage controller: a map of the house, a heartbeat, and for one player a secret position.
import { t } from "./i18n.js"; import { $, $$, esc } from "./util.js"; import { sfx } from "./sound.js"; import { ROOMS, DOORS, DOOR, HUNTERS } from "./hunt-rules.js"; import { monster } from "./hunt-art.js";
const ITEM = { key: "🔑", torch: "🔦", sock: "🧦" };
export function huntPhone(app, seat, act) {
  let S, H, step = -1, sent = false, shown = "", pow = false, go = null, due = 0;
  setInterval(() => { const b = $(".hq-clock i", app); if (b && S) b.style.transform = `scaleX(${Math.max(0, Math.min(1, (due - Date.now()) / (S.secs * 1000)))})`; }, 200);
  setInterval(() => { if (S?.phase === "move" && H?.heart >= 2 && $(".hq", app) && !document.hidden) { navigator.vibrate?.(H.heart > 2 ? [70, 90, 110] : [45]); sfx("beat"); } }, 1000);
  const name = (id) => S.players.find((p) => p.id === id)?.name ?? "";
  // The map: enabled rooms are the ones you can tap. Everybody still inside the house is drawn on it, as on the TV.
  const map = (can, here, label) => `<div class="hq-map">${ROOMS.map((r) => `<button class="r-${r} ${r === here ? "here" : ""}" data-r="${r}" ${can.includes(r) ? "" : "disabled"}><b>${t("hr_" + r)}</b><span>${S.players.filter((p) => S.at[p.id] === r && p.id !== seat.id).map((p) => esc(p.av)).join("")}${H.balloons?.includes(r) ? "🎈" : ""}</span><i>${r === here ? label : S.found[r] ? ITEM[S.found[r]] : r === DOOR ? (S.keys >= S.need ? "🚪" : "🔒") : ""}</i></button>`).join("")}</div>`;
  const beat = () => `<div class="hq-heart h${H.heart}"><i>❤️</i><div><b>${t("mz_b" + H.heart)}</b><small>${t(H.lives > 1 ? "mz_life2" : "mz_life1")}${H.torch ? ` · 🔦 ${t("mz_torch")}` : ""}</small></div></div>`;
  function send(say) { if (sent) return; sent = true; sfx("lock"); navigator.vibrate?.(30); const n = step; paint(); act("do", "", { n, say }).then((ok) => { if (!ok && n === step) { sent = false; paint(); } }); }
  let bar = "", big = () => {}; const paint = () => { shown = ""; draw(); };
  function draw() {
    const me = S.players.find((p) => p.id === seat.id), mine = S.who.includes(seat.id) && !S.done.includes(seat.id) && !sent, key = JSON.stringify([step, S.phase, mine, S.captain, S.lang, H?.role, me.pts]); if (key === shown && (S.phase === "podium" || $(".hq, .ph-wait", app))) return; shown = key;
    if (S.phase === "podium") return big(me.place === 1 ? "👑" : t("place", { n: me.place }), t("mz_pts", { n: me.pts }), S.captain === seat.id ? `<button class="btn gold big">${t("play")}</button>` : "");
    const hunter = S.hunter === seat.id; if (!H) return;
    if (S.phase === "type") { if (!hunter || !mine) return big(hunter ? "👹" : "😱", hunter ? t("mz_sent") : t("mz_run", { a: esc(name(S.hunter)) })); app.innerHTML = `${bar}<div class="hq"><h2>${t("mz_choose")}</h2><div class="hq-types">${HUNTERS.map((k) => `<button data-k="${k}">${monster(k)}<div><b>${t("hm_" + k)}</b><small>${t("hp_" + k)}</small></div></button>`).join("")}</div></div>`; $$("[data-k]", app).forEach((b) => (b.onclick = () => send(b.dataset.k))); return; }
    if (H.role === "out") return big(t("mz_free"), t("mz_free_d")); if (S.phase !== "move" || !mine) return big(hunter ? "👹" : H.role === "caught" ? "👻" : "🤫", t("mz_sent"));
    const tick = `<div class="hq-clock"><i></i></div>`; let html, rooms = (l) => l.filter((x) => x.startsWith("go:")).map((x) => x.slice(3));
    if (hunter) {
      const all = pow && S.type === "ghost", aim = pow && S.type === "granny" && go; html = `<h2>${t(aim ? "mz_aim" : all ? "mz_walls" : "mz_hunt")}</h2><p>${t(aim || all ? "mz_cover" : "mz_hunt_d")}</p>${map(aim ? DOORS[go] : all ? ROOMS : [H.at, ...DOORS[H.at]], aim ? go : H.at, "👹")}<button class="hq-pow" data-pow aria-pressed="${pow}" ${H.left ? "" : "disabled"}>${monster(S.type)}<div><b>${t("hq_" + S.type)}</b><small>${H.left ? t("mz_left", { n: H.left }) : t("none")}</small></div></button>${aim ? "" : `<button class="hq-do look" data-r="${H.at}">🔍 ${t("mz_check")}</button>`}`;
    } else if (H.role === "caught") html = `<h2>${t("mz_ghost")}</h2><p>${t("mz_ghost_d")}</p>${map(ROOMS, null, "")}`;
    else { const c = H.can, b = (k, e, cls = "") => (c.includes(k) ? `<button class="hq-do ${cls}" data-do="${k}">${e} ${t("mz_" + k)}</button>` : ""); html = `${beat()}<p>${t(H.stuck ? "mz_stuck" : "mz_go")}</p>${map(rooms(c), H.at, esc(me.av))}<div class="hq-acts">${b("leave", "🏃", "exit")}${b("search", "🔍", "look")}${c.includes("hide") ? b("hide", "🙈") : `<button class="hq-do" disabled>${t("mz_nohide")}</button>`}${c.includes("search") || c.includes("leave") ? "" : b("stay", "⏳")}</div>`; }
    app.innerHTML = `${bar}${tick}<div class="hq ${hunter ? "evil" : ""}">${html}</div>`;
    $$("[data-do]", app).forEach((b) => (b.onclick = () => send(b.dataset.do))); if ($("[data-pow]", app)) $("[data-pow]", app).onclick = () => { pow = !pow; go = null; sfx("tap"); paint(); };
    $$("[data-r]", app).forEach((b) => (b.onclick = () => { const r = b.dataset.r; if (hunter && pow && S.type === "granny") { if (!go) { go = r; sfx("tap"); return paint(); } return send(`go:${go}+pow:${r}`); } send(`go:${r}${hunter && pow ? "+pow" : ""}`); }));
  }
  return function (state, b, bg, fresh, hand) {
    S = state; bar = b; big = bg; if (hand) H = hand; if (fresh) shown = "";
    if (S.step !== step) { step = S.step; sent = pow = false; go = null; due = Date.now() + S.left; if (S.who.includes(seat.id)) navigator.vibrate?.([60, 40, 60]); }
    app.classList.toggle("hq-hot", S.phase === "move" && H?.heart === 3); draw();
  };
}
