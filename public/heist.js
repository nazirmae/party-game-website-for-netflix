import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import { raccoon, police, roomArt } from "./art.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { BANK } from "./heist-words.js"; import { ROOMS, GRACE, WARN, HOLD, DUCK, missCost, goal, windowMs, eventsAt, deal, start, label, order, parse, legal, hit, pay } from "./heist-rules.js";
const { sfx } = snd, NOISE = 2;

export function runHeist(app, room) {
  const K = createKit(app, room, {
    app: "heist", min: 2, how: ["hh1", "hh2", "hh3", "hh4"], others: [], option: { key: "level", label: "h_level", values: [1, 2, 3] },
    fresh: { level: 1, alarm: 0, loot: 0, deal: 0, panels: {}, vals: {}, done: 0, used: [], won: false, record: false }, player: { hands: 0, voice: 0 },
    fast: () => K.G.phase === "play", frame, state, act, begin,
  });
  const { G, P, nm } = K; let orders = {}, gap = {}, ev = null, evs = [], seq = 0, sleepy = {}, lastN = {}, ducked = {}, touches = {};
  const money = (n) => "$" + n.toLocaleString("en-US");
  // A phone that has gone quiet stops getting orders, so one dead battery can't sink the crew.
  const awake = (ps) => { const a = ps.filter((p) => (sleepy[p.id] ?? 0) < 3); return a.length ? a : ps; };
  const crew = () => { const h = G.players.filter((p) => !p.bot); return h.length ? h : G.players; };
  const words = (o) => { const c = G.panels[o.who][o.i]; return c.k === "tap" ? c.s.split("|")[1] : t(c.k === "dial" ? "h_set" : o.want ? "h_on" : "h_off", { a: c.s, n: o.want }); };
  function state() {
    const now = Date.now(), on = G.phase === "play";
    return { deal: G.deal, loot: G.loot, won: G.won, room: G.round, ev: on && ev ? { n: ev.n, kind: ev.kind, left: Math.max(0, ev.end - now), hold: now > ev.warn } : null,
      players: G.players.map((p) => { const o = orders[p.id]; return { id: p.id, name: p.name, av: p.av, col: p.col, hands: p.hands, voice: p.voice, vals: G.vals[p.id] ?? [], touch: touches[p.id] ?? 0, duck: ducked[p.id] ?? 0,
        panel: on || G.phase === "intro" ? (G.panels[p.id] ?? []).map((c) => ({ k: c.k, label: label(c) })) : [], order: on && o ? { n: o.n, text: words(o), left: Math.max(0, o.until - now), ms: o.ms } : null, miss: p.miss ?? 0 }; }) };
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { hands: 0, voice: 0, miss: 0 })); Object.assign(G, { round: 1, alarm: 0, loot: 0, won: false, record: false }); G.phase = "intro"; show(); }

  /* drawing */
  const ui = {};
  function frame() {
    app.className = "stage caper"; app.innerHTML = `<div class="siren"></div><div class="stars"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="cash"></div></div>
    <div class="bank"><div class="sign">${t("h_bank")}</div><div class="halls">${[1, 2, 3, 4].map((i) => `<div class="hall h${i}">${roomArt(i)}<small>${t("h_r" + i)}</small></div>`).join("")}</div><div class="gang"></div></div>
    <div class="road"><div class="flag">🏦</div><div class="cop">${police()}</div><div class="alarm"></div></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "cash", "gang", "cop", "alarm", "siren"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  function gang() { ui.gang.className = "gang n" + G.players.length; ui.gang.innerHTML = G.players.map((p, i) => `<div class="thief" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--d:${-i * 0.17}s"><span>${esc(p.av)}</span></div>`).join(""); }
  const thief = (id) => $$(".thief", ui.gang).find((e) => e.dataset.id === id);
  function meters() {
    const part = Math.min(1, G.done / (G.need || 1)), at = Math.min(ROOMS, G.round || 1) - 1; ui.gang.style.left = `${at * 25 + 1 + part * (G.players.length === 4 ? 4 : 8)}%`; ui.cash.textContent = money(G.loot);
    ui.alarm.textContent = t("h_alarm", { n: Math.min(100, Math.round(G.alarm)) }); ui.cop.style.left = `${86 - 80 * Math.min(1, G.alarm / 100)}%`; ui.siren.style.opacity = Math.min(0.85, G.alarm / 110); app.classList.toggle("hotcops", G.alarm >= 65);
    $$(".hall", app).forEach((h, i) => { h.classList.toggle("lit", i === at); h.classList.toggle("past", i < at); });
  }
  const pop = (id, text, bad) => { const e = thief(id); if (!e) return; $(".pop", e)?.remove(); e.insertAdjacentHTML("beforeend", `<b class="pop ${bad ? "minus" : ""}">${text}</b>`); };

  /* what phones do: each one sends the full position of its own panel, so a lost or late message can't lose a tap */
  function act(id, a) {
    if (a.kind !== "panel" || G.phase !== "play" || a.to !== String(G.deal) || a.n <= (lastN[id] ?? 0)) return;
    const s = parse(a.say); lastN[id] = a.n; if (!s || !legal(G.panels[id], s.vals)) return; sleepy[id] = 0; use(id, s.vals, s.touch, s.duck);
  }
  function use(id, vals, touch, duck) {
    const old = G.vals[id], moved = vals.map((v, i) => (v !== old[i] ? i : -1)).filter((i) => i >= 0), touched = touch > (touches[id] ?? 0); G.vals[id] = vals; touches[id] = touch; ducked[id] = duck;
    if (ev) {
      if (ev.kind === "duck" && duck === ev.n && !ev.ok.includes(id)) { ev.ok.push(id); pop(id, "👇"); sfx("lock"); }
      if (ev.kind === "freeze" && touched && Date.now() > ev.warn + 900 && !ev.bad.includes(id)) { ev.bad.push(id); alarm(missCost(crew().length)); pop(id, "👀", true); say(t("h_moved", { a: nm(id) })); sfx("nope"); }
      return K.changed();
    }
    for (const i of moved) {
      const to = Object.keys(orders).find((k) => orders[k] && hit(orders[k], id, i, vals[i]));
      if (to) { const o = orders[to], left = (o.until - Date.now()) / o.ms; G.done++; G.loot += pay(G.round, left); G.alarm = Math.max(0, G.alarm - 1); P(id).hands++; P(to).voice++; orders[to] = null; gap[to] = Date.now() + 500; sleepy[to] = 0; pop(id, "✔"); sfx("coin"); }
      else { alarm(NOISE); pop(id, "🔊", true); }
    }
    if (moved.length) { meters(); K.changed(); }
  }
  function alarm(n) { G.alarm = Math.min(100, G.alarm + n); meters(); }

  /* the show */
  const show = () => K.play(async (wait) => {
    frame(); if (G.phase === "clear") G.round++; snd.playMusic("heist");
    while (G.round <= ROOMS) {
      orders = {}; gap = {}; ev = null; sleepy = {}; lastN = {}; ducked = {}; touches = {}; G.deal = 1 + Math.floor(Math.random() * 1e9); G.panels = deal(G.players.map((p) => p.id), BANK[getLang()], G.used); if (G.used.length > 60) G.used = G.used.slice(-30);
      G.vals = Object.fromEntries(G.players.map((p) => [p.id, start(G.panels[p.id])])); G.done = 0; G.need = goal(G.round, crew().length); evs = eventsAt(G.round).map((x) => Math.round(x * G.need)); G.phase = "intro"; kinds = kinds.length ? kinds : shuffle(["freeze", "duck"]);
      gang(); meters(); ui.isl.textContent = t("h_room", { a: G.round, b: ROOMS }); say(""); K.changed(); sfx("horn");
      K.show(`<div class="banner job"><small>${ui.isl.textContent}</small><h2>${t("h_r" + G.round)}</h2><p>${t(G.round === 1 ? "h_go1" : G.round === 2 ? "h_go2" : G.round === 3 ? "h_go3" : "h_go4")}</p></div>`, "intro"); await wait(G.round === 1 ? 5500 : 4000); K.show("");
      G.phase = "play"; say(t("h_shout")); if (!(await run(wait))) return finish(false, wait);
      orders = {}; ev = null; const calm = Math.round((100 - G.alarm) / 10) * 100 * G.round; G.loot += calm; G.alarm *= 0.6; G.phase = "clear"; meters(); K.changed(); sfx("win"); say(t("h_clear", { n: money(calm) })); $$(".thief", ui.gang).forEach((e) => e.classList.add("yay")); await wait(3400); G.round++;
    }
    return finish(true, wait);
  });
  let kinds = [];
  async function run(wait) {
    let tick = 0; K.changed();
    for (;;) {
      await wait(100); const now = Date.now();
      if (G.alarm >= 100) return false; if (G.done >= G.need) return true;
      if (!ev && evs.length && G.done >= evs[0]) {
        evs.shift(); orders = {}; const kind = kinds.pop() ?? shuffle(["freeze", "duck"])[0], warn = now + WARN; ev = { n: ++seq, kind, warn, end: kind === "freeze" ? warn + HOLD : now + DUCK, ok: [], bad: [] };
        say(t(kind === "freeze" ? "h_freeze" : "h_duck")); app.classList.add("ev-" + kind); sfx("curse"); K.changed();
      }
      if (ev) {
        if (ev.kind === "duck") for (const p of G.players) if (p.bot && !ev.ok.includes(p.id) && now > ev.end - DUCK + 1500) { ev.ok.push(p.id); pop(p.id, "👇"); }
        const all = ev.kind === "duck" && G.players.every((p) => ev.ok.includes(p.id));
        if (all || now > ev.end + GRACE) {
          const late = ev.kind === "duck" ? awake(crew()).filter((p) => !ev.ok.includes(p.id)) : []; late.forEach((p) => { alarm(missCost(crew().length)); pop(p.id, "👀", true); });
          const clean = !late.length && !ev.bad.length; say(clean ? t("h_safe") : t("h_seen", { a: K.names([...late.map((p) => p.id), ...ev.bad]) })); sfx(clean ? "split" : "nope");
          app.classList.remove("ev-freeze", "ev-duck"); ev = null; crew().forEach((p) => (gap[p.id] = now + 1500)); K.changed();
        }
        continue;
      }
      let news = false; const hands = awake(G.players).map((p) => p.id);
      for (const { id } of awake(crew())) {
        const o = orders[id];
        if (o && now > o.until + GRACE) { orders[id] = null; gap[id] = now + 700; P(id).miss = (P(id).miss ?? 0) + 1; sleepy[id] = (sleepy[id] ?? 0) + 1; if (o.who !== id) sleepy[o.who] = P(o.who).bot ? 0 : (sleepy[o.who] ?? 0) + 1; alarm(missCost(crew().length)); pop(id, "✖", true); sfx("nope"); say(t("h_late", { a: nm(id) })); news = true; }
        else if (!o && now > (gap[id] ?? 0)) { const x = order(id, G.panels, G.vals, Object.values(orders).filter(Boolean), hands); if (x) { const ms = windowMs(G.round, G.level); orders[id] = { ...x, n: ++seq, ms, until: now + ms, bot: now + 2500 + Math.random() * 3500 }; news = true; } }
      }
      for (const o of Object.values(orders)) if (o && P(o.who).bot && now > o.bot) { const v = [...G.vals[o.who]]; v[o.i] = o.want ?? v[o.i] + 1; use(o.who, v, 0, 0); }
      if (G.alarm >= 65 && now - tick > 900) { tick = now; sfx("tick"); }
      if (news) K.changed();
    }
  }
  async function finish(won, wait) { G.won = won; G.phase = "end"; orders = {}; ev = null; K.changed(); if (!won) { sfx("boom"); app.classList.add("caught"); say(t("h_bust")); await wait(2600); app.classList.remove("caught"); } podium(true); }
  function podium(isNew) {
    if (isNew && G.won) { const best = saved.get("hcBest") ?? 0; G.record = G.loot > best; if (G.record) saved.set("hcBest", G.loot); }
    G.phase = "podium"; gang(); G.round = Math.min(G.round, ROOMS); meters(); K.changed(); snd.playMusic(false); sfx(G.won ? "win" : "curse"); say(""); ui.isl.textContent = "";
    const top = (k) => { const m = Math.max(...G.players.map((p) => p[k])); return m ? { who: K.names(G.players.filter((p) => p[k] === m).map((p) => p.id)), m } : null; }, h = top("hands"), v = top("voice"), best = saved.get("hcBest");
    K.show(`<div class="verdict haul ${G.won ? "won" : "imp"}"><div class="rac">${raccoon(G.won)}</div><h2>${t(G.won ? "h_win" : "h_lose")}</h2><p class="sum">${money(G.loot)}</p><p>${t(G.won ? (G.record ? "h_record" : "h_best") : "h_gone", { n: money(best ?? 0), a: G.round })}</p>${h ? `<p>🖐️ ${t("h_hands", { a: h.who, n: h.m })}</p>` : ""}${v ? `<p>📣 ${t("h_voice", { a: v.who, n: v.m })}</p>` : ""}
      <div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div></div>`, "podium");
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame(); gang(); meters();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium" || G.phase === "end") podium(G.phase === "end"); else show();
}
