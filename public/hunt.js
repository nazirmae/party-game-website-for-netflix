// Carnage on the big screen: the house, everybody hiding in it, and a monster only one phone can see. Rules in hunt-rules.js.
import { t } from "./i18n.js"; import { $, $$, esc, COLORS, sleep } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js"; import { actor } from "./cast.js";
import * as R from "./hunt-rules.js"; import { monster, roomArt, slipper } from "./hunt-art.js";
const { sfx } = snd, SECS = { type: 18, move: 22 }, ITEM = { key: "🔑", torch: "🔦", sock: "🧦" };

export function runHunt(app, room) {
  if (room.game && room.game.ver !== 3) room = { ...room, game: null }; // a night saved by the old word game
  const K = createKit(app, room, {
    app: "carnage", min: 3, how: ["mz_how1", "mz_how2", "mz_how3", "mz_how4"], option: { key: "nights", label: "mz_len", values: [2, 3, 4] },
    fresh: { ver: 3, nights: 3, at: "night", N: null, step: 0, ans: {}, who: [], hunted: [] }, player: { pts: 0 }, frame, state, act, begin,
  });
  const { G, P, nm, names } = K, ui = {}; let end = 0, secs = 1;
  const clock = (h) => `${h < 2 ? 12 : h >> 1}:${h % 2 ? "30" : "00"}`, on = () => !["lobby", "podium"].includes(G.phase);
  function state() {
    const N = G.N, busy = on() && G.hunter; return { step: G.step, secs, left: Math.max(0, end - Date.now()), who: G.who, done: Object.keys(G.ans), hunter: G.hunter, type: N?.type, hour: N?.hour ?? 0, clock: clock(N?.hour ?? 0), keys: N?.keys ?? 0, need: N?.need ?? 0, found: N?.found ?? {}, at: N ? Object.fromEntries(R.inside(N).map((id) => [id, N.preys[id].at])) : {},
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, place: 1 + G.players.filter((q) => q.pts > p.pts).length })),
      ...(busy ? { hands: Object.fromEntries(G.players.filter((p) => !p.bot).map(({ id }) => { const p = N?.preys[id]; return [id, id === G.hunter ? { role: "hunter", at: N?.at, left: N?.left, balloons: N?.balloons ?? [] } : p ? { role: p.state, at: p.at, can: R.moves(N, id), heart: R.heart(N, id), lives: p.lives, torch: p.torch, stuck: p.stuck, hid: p.hid } : { role: "wait" }]; })) } : {}) };
  }
  function begin() { G.players.forEach((p) => (p.pts = 0)); Object.assign(G, { round: 0, at: "night", N: null, hunter: null }); show(); }
  // Everybody gets a turn as the monster before anybody repeats; bots only if there is nobody else.
  function nextHunter() { const people = G.players.filter((p) => !p.bot).map((p) => p.id), all = people.length ? people : G.players.map((p) => p.id); let free = all.filter((id) => !G.hunted.includes(id)); if (!free.length) { G.hunted = G.hunted.slice(-1).filter(() => all.length > 1); free = all.filter((id) => !G.hunted.includes(id)); } const id = shuffle(free)[0]; G.hunted.push(id); return id; }

  /* drawing */
  function frame() {
    app.className = "stage hz"; app.innerHTML = `<div class="hz-moon"></div><div class="hz-fog"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><div class="hz-house"><i class="hz-roof"></i>${R.ROOMS.map((r) => `<div class="hz-room r-${r}" data-r="${r}"><div class="art3"></div><b>${t("hr_" + r)}</b><u></u></div>`).join("")}<div class="hz-people"></div></div>
      <aside class="hz-side"><div class="hz-time"></div><div class="hz-keys"></div><ul></ul></aside><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const [k, q] of Object.entries({ isl: ".isl", caption: ".caption", clock: ".clock", house: ".hz-house", people: ".hz-people", time: ".hz-time", keys: ".hz-keys", list: ".hz-side ul", fx: ".fx" })) ui[k] = $(q, app); K.tools(); ui.got = -1;
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, cell = (r) => $(`[data-r="${r}"]`, ui.house), body = (id) => $$(".hz-guy", ui.people).find((e) => e.dataset.id === id);
  function place(N, where = {}) { // people line up inside their room
    const box = ui.house.getBoundingClientRect(), w = ui.people.firstChild?.offsetWidth ?? 60, by = {};
    for (const id of Object.keys(N.preys)) { const e = body(id); if (!e) continue; const st = N.preys[id].state; e.classList.toggle("gone", st === "out"); e.classList.toggle("dead", st === "caught"); if (st === "in") (by[where[id] ?? N.preys[id].at] ??= []).push(e); }
    for (const [r, l] of Object.entries(by)) { const c = cell(r).getBoundingClientRect(), gap = Math.min(w * 1.02, (c.width - w * 1.1) / Math.max(1, l.length - 1)); l.forEach((e, i) => { e.style.left = `${c.left - box.left + c.width / 2 + (i - (l.length - 1) / 2) * gap - w / 2}px`; e.style.top = `${c.bottom - box.top - w * 1.08 - c.height * 0.05}px`; }); }
  }
  const mood = (id, m) => { const a = $(".actor", body(id)); a?.classList.remove("shock", "sad", "evil", "talk"); if (m) a?.classList.add(m); };
  function people(N) { ui.people.innerHTML = Object.keys(N.preys).map((id, i) => { const p = P(id); return p ? `<div class="hz-guy" data-id="${esc(id)}" style="--c:${COLORS[p.col]};--i:${i}">${actor(p.av, { mask: false })}<span>${esc(p.name)}</span></div>` : ""; }).join(""); place(N); }
  function side(N) {
    ui.time.textContent = clock(N.hour); ui.keys.innerHTML = Array.from({ length: N.need }, (_, i) => `<i class="${i < N.keys ? "got" : ""}">🔑</i>`).join(""); ui.isl.textContent = t("mz_night", { a: G.round, b: G.nights }); app.classList.toggle("hz-open", R.open(N)); app.style.setProperty("--night", N.hour / R.HOURS);
    for (const r of R.ROOMS) { const c = cell(r); c.classList.toggle("seen", !!N.found[r]); $("u", c).textContent = N.found[r] ? ITEM[N.found[r]] : r === R.DOOR ? "" : "?"; if (!$(".art3 svg", c) || (r === R.DOOR && ui.got !== N.keys)) $(".art3", c).innerHTML = roomArt(r, N.need, N.keys); } ui.got = N.keys;
    ui.list.innerHTML = G.players.map((p) => { const q = N.preys[p.id], hunter = p.id === N.hunter; return `<li data-id="${esc(p.id)}" class="${G.ans[p.id] ? "in" : ""} ${q?.state ?? ""} ${hunter ? "evil" : ""}" style="--c:${COLORS[p.col]}"><span>${hunter ? "👹" : q?.state === "caught" ? "👻" : esc(p.av)}</span><b>${esc(p.name)}</b><em>${hunter ? "" : q?.state === "out" ? "🚪" : q?.state === "in" ? "❤️".repeat(q.lives) + (q.torch ? "🔦" : "") : ""}</em></li>`; }).join("");
  }
  const beast = (N, r, cls = "") => { $$(".hz-lurk", ui.house).forEach((e) => e.remove()); if (r) cell(r).insertAdjacentHTML("beforeend", `<div class="hz-lurk ${cls}">${monster(N.type)}</div>`); };

  /* asking phones */
  function act(id, a) { if (a.kind !== "do" || !(G.phase in SECS) || a.n !== G.step || !G.who.includes(id) || G.ans[id]) return; const v = a.say; if (G.phase === "type" ? R.HUNTERS.includes(v) : R.legal(G.N, id, v)) lock(id, v); }
  function lock(id, v) { G.ans[id] = v; $$("li", ui.list).find((e) => e.dataset.id === id)?.classList.add("in"); sfx("lock"); K.changed(); }
  async function ask(phase, who, wait) {
    Object.assign(G, { phase, who, ans: {}, step: G.step + 1 }); secs = SECS[phase] + (G.N?.hour === 0 ? 12 : 0); end = Date.now() + secs * 1000; K.changed(); if (G.N) side(G.N); ui.clock.hidden = false; let was = -1; const bots = who.filter((id) => P(id)?.bot).map((id) => ({ id, at: Date.now() + 1500 + Math.random() * 4500 }));
    while (Date.now() < end + 1500 && !who.every((id) => G.ans[id])) {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s && s <= 5) sfx("tick"); }
      for (const b of bots) if (!G.ans[b.id] && Date.now() > b.at) lock(b.id, phase === "type" ? shuffle(R.HUNTERS)[0] : b.id === G.hunter ? R.botHunter(G.N) : R.botPrey(G.N, b.id));
      await wait(150);
    }
    ui.clock.hidden = true; return { ...G.ans };
  }
  const calm = () => { Object.assign(G, { phase: "show", who: [], ans: {}, step: G.step + 1 }); K.changed(); };

  async function tell(N, events, before, wait) {
    const a = (e) => nm(e.id), r = (x) => `<b>${t("hr_" + x)}</b>`, where = { ...before }, walk = events.find((e) => e.t === "walk"); let quiet = true;
    if (walk) { walk.walk.forEach((w) => { where[w.id] = w.to; body(w.id)?.classList.add("run"); }); place2(where); sfx("fuse"); } await wait(1300); $$(".run", ui.people).forEach((e) => e.classList.remove("run"));
    for (const e of events) {
      if (e.t === "walk") continue; quiet = false;
      if (e.t === "find") { const c = cell(e.at); say(t("hx_find_" + e.it, { a: names(e.who.slice(0, 2)) })); c.insertAdjacentHTML("beforeend", `<i class="hz-item">${ITEM[e.it]}</i>`); $("u", c).textContent = ITEM[e.it]; c.classList.add("seen"); sfx(e.it === "key" ? "coin" : e.it === "torch" ? "split" : "nope"); e.who.forEach((id) => mood(id, e.it === "sock" ? "sad" : "talk")); await wait(1500); $(".hz-item", c)?.remove(); e.who.forEach((id) => mood(id)); if (e.last) { side(N); say(t("mz_openn")); sfx("win"); app.classList.add("hz-flash"); await wait(2000); app.classList.remove("hz-flash"); } }
      if (e.t === "pop") { say(t("hx_pop", { a: a(e) })); cell(e.at).classList.add("boom"); sfx("boom"); mood(e.id, "shock"); await wait(1700); cell(e.at).classList.remove("boom"); mood(e.id); }
      if (e.t === "wail") { say(t("hx_wail")); sfx("curse"); app.classList.add("hz-chill"); await wait(1700); app.classList.remove("hz-chill"); }
      if (e.t === "bark") { beast(N, e.at, "up"); say(t("hx_bark", { r: t("hr_" + e.at) })); sfx("horn"); await wait(1500); }
      if (e.t === "throw") { say(t("hx_throw", { r: t("hr_" + e.at) })); sfx("throw"); const [x, y] = K.mid(cell(e.from)), [X, Y] = K.mid(cell(e.at)), s = document.createElement("div"); s.className = "hz-slip"; s.innerHTML = `<svg viewBox="-10 -30 125 60"><g stroke="#14213a" stroke-width="6">${slipper}</g></svg>`; ui.fx.append(s); s.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(0) scale(.4)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 90}px) translate(-50%,-50%) rotate(500deg) scale(2.4)` }, { transform: `translate(${X}px,${Y}px) translate(-50%,-50%) rotate(1080deg) scale(1)` }], { duration: 1000, fill: "forwards" }); await wait(1050); s.remove(); cell(e.at).classList.add("boom"); sfx("crash"); await wait(700); cell(e.at).classList.remove("boom"); }
      if (["fright", "caught", "flash"].includes(e.t)) {
        const bad = e.t !== "flash"; mood(e.id, "shock"); if (e.how !== "throw") beast(N, e.at, "up"); app.classList.add("hz-shake"); sfx("boom"); K.show(`<div class="hz-scare ${e.t}">${bad ? monster(N.type) : `<i>🔦</i>`}<h2>${bad ? t("mz_scream") : "⚡"}</h2><div style="--c:${COLORS[P(e.id).col]}">${actor(P(e.id).av, { mask: false, mood: bad ? "shock" : "evil" })}</div></div>`, "hz-over"); await wait(1500); app.classList.remove("hz-shake"); K.show(""); say(t("hx_" + e.t, { a: a(e) }));
        if (e.t === "fright") { where[e.id] = e.to; body(e.id)?.classList.add("run"); place2(where); sfx("fuse"); } if (e.t === "caught") { body(e.id)?.classList.add("dead"); sfx("curse"); } await wait(2000); $$(".run", ui.people).forEach((x) => x.classList.remove("run")); mood(e.id);
      }
      if (e.t === "out") { say(t("hx_out", { a: a(e) })); body(e.id)?.classList.add("gone"); sfx("win"); await wait(1700); }
      if (e.t === "spot") { beast(N, e.at, "up"); say(t(e.by === "ghost" ? "hx_spotg" : "hx_spot", { r: t("hr_" + e.at) })); sfx("nope"); await wait(1900); }
    }
    if (quiet) { say(t("hx_quiet")); await wait(900); } beast(N, null);
    function place2(at) { place({ preys: Object.fromEntries(Object.keys(N.preys).filter((id) => before[id] && !body(id)?.classList.contains("dead")).map((id) => [id, { at: at[id], state: "in" }])) }); }
  }

  /* the nights. The game is saved before every move, so a reload only repeats the current half hour. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("carnage");
    for (;;) {
      if (G.at === "night") { if (G.round >= G.nights) return podium(); G.round++; G.N = null; G.hunter = nextHunter(); G.at = "type"; }
      if (G.at === "type") {
        if (!P(G.hunter)) G.hunter = nextHunter(); const h = P(G.hunter), blank = R.newNight(G.players.map((p) => p.id), G.hunter, "granny"); side(blank); ui.list.innerHTML = ""; sfx("horn");
        K.show(`<div class="banner hz-ban"><small>${t("mz_night", { a: G.round, b: G.nights })}</small><p>${t("mz_monster")}</p><div class="hz-who" style="--c:${COLORS[h.col]}">${actor(h.av, { mask: false, mood: "evil" })}</div><h2>${esc(h.name)}</h2><p>${t("mz_choosing", { a: esc(h.name) })}</p></div>`, "intro"); await wait(1500);
        const pick = (await ask("type", [G.hunter], wait))[G.hunter] ?? shuffle(R.HUNTERS)[0]; G.N = R.newNight(G.players.map((p) => p.id), G.hunter, pick); G.at = "play"; calm(); sfx("curse");
        K.show(`<div class="banner hz-ban big3">${monster(pick)}<div><h2>${t("hm_" + pick)}</h2><p>${t("hp_" + pick)}</p></div></div>`, "intro"); await wait(4600); K.show("");
      }
      const N = G.N; ui.got = -1; people(N); side(N); beast(N, null);
      while (!R.ended(N)) {
        app.classList.toggle("hz-late", N.hour >= R.HOURS - 3); say(`${clock(N.hour)} · ${t("mz_pick")}`); K.changed(); if (N.hour === 0) { say(t("mz_dark")); sfx("night"); await wait(1200); say(t("mz_pick")); }
        const free = Object.keys(N.preys).filter((id) => N.preys[id].state === "out"), picks = await ask("move", G.players.map((p) => p.id).filter((id) => id === N.hunter || (N.preys[id] && !free.includes(id))), wait), before = Object.fromEntries(R.inside(N).map((id) => [id, N.preys[id].at])), hearts = R.turn(N, picks);
        calm(); await tell(N, hearts, before, wait); place(N); side(N); K.changed(); await wait(500);
      }
      const pts = R.points(N); if (G.at === "play") { for (const [id, n] of Object.entries(pts)) if (P(id)) P(id).pts += n; G.at = "night"; G.last = pts; } calm(); const alive = Object.values(N.preys).some((p) => p.state !== "caught"), dawn = N.hour >= R.HOURS; app.classList.add("hz-sun"); say(""); sfx(alive ? "morning" : "curse"); if (alive && dawn) { beast(N, N.at, "up"); say(t("mz_dawn")); await wait(2400); say(""); }
      const max = Math.max(1, ...G.players.map((p) => p.pts)); K.show(`<div class="board"><h2>${t(alive ? "mz_some" : "mz_all")}</h2><p class="hz-sc">${t("mz_score")}</p>${[...G.players].sort((a, b) => b.pts - a.pts).map((p, i) => `<div class="row" style="--c:${COLORS[p.col]};--i:${i}"><em>${p.id === N.hunter ? "👹" : { out: "🚪", in: "🌅", caught: "👻" }[N.preys[p.id]?.state] ?? ""}</em><span>${esc(p.av)} ${esc(p.name)}</span><i><u style="width:${(p.pts / max) * 100}%"></u></i><b>${p.pts}</b><small>${pts[p.id] ? "+" + pts[p.id] : ""}</small></div>`).join("")}</div>`, "stand"); await wait(7000); K.show(""); app.classList.remove("hz-sun", "hz-late", "hz-open"); ui.people.innerHTML = ""; beast(N, null);
    }
  });
  function podium() {
    const r = [...G.players].sort((a, b) => b.pts - a.pts), win = r.filter((p) => p.pts === r[0].pts), pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length; G.phase = "podium"; G.who = []; G.step++; K.crown(win.map((p) => p.id)); K.changed(); snd.playMusic(false); sfx("win"); say(""); ui.isl.textContent = "";
    K.show(`<h2>${t(win.length > 1 ? "t_tie" : "t_win", { a: names(win.map((p) => p.id)) })}</h2><div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}">${actor(p.av, { mask: false, mood: i === 1 ? "evil" : "" })}<div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>${t("mz_pts", { n: p.pts })}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${p.pts})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % 8]}"></i>`); $("[data-again]", app).onclick = () => K.start(); $("[data-lob]", app).onclick = K.toLobby;
  }
  addEventListener("resize", async () => { await sleep(120); if (!K.over && G.N && ui.people?.children.length && ui.people.isConnected) place(G.N); });
  frame(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
