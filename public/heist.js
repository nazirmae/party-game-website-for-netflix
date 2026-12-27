import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import { police } from "./art.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { ICONS, pic, thief, trio, place } from "./heist-art.js"; import { WORDS } from "./heist-words.js"; import { LEVELS, ROOMS, GRACE, WARN, HOLD, DUCK, goal, windowMs, chances, surpriseAt, deal, order, parse, pay } from "./heist-rules.js";
const { sfx } = snd;

export function runHeist(app, room) {
  const K = createKit(app, room, {
    app: "heist", min: 2, how: ["hh1", "hh2", "hh3"], others: [], option: { key: "level", label: "h_level", values: [1, 2, 3], show: (n) => t("h_l" + n) },
    fresh: { level: 1, lost: 0, loot: 0, deal: 0, panels: {}, vals: {}, done: 0, won: false, record: false }, player: { hands: 0, voice: 0 },
    fast: () => K.G.phase === "play", frame, state, act, begin,
  });
  const { G, P, nm } = K; let orders = {}, gap = {}, ev = null, seq = 0, sleepy = {}, lastN = {}, ducked = {}, touches = {}, oops = 0, next = "freeze"; G.lost ??= 0;
  const money = (n) => "$" + n.toLocaleString("en-US"), L = () => LEVELS[G.level] ?? LEVELS[1], word = (k) => WORDS[getLang()][k];
  // A phone that has gone quiet stops getting orders, so one dead battery can't sink the crew.
  const awake = (ps) => { const a = ps.filter((p) => (sleepy[p.id] ?? 0) < 3); return a.length ? a : ps; };
  const crew = () => { const h = G.players.filter((p) => !p.bot); return h.length ? h : G.players; }, all = () => chances(crew().length, G.level);
  function state() {
    const now = Date.now(), on = G.phase === "play", hot = Object.values(orders).filter((o) => o?.glow);
    return { deal: G.deal, loot: G.loot, won: G.won, room: G.round, ev: on && ev ? { n: ev.n, kind: ev.kind, left: Math.max(0, ev.end - now) } : null,
      players: G.players.map((p) => { const o = orders[p.id]; return { id: p.id, name: p.name, av: p.av, col: p.col, hands: p.hands, voice: p.voice, vals: G.vals[p.id] ?? [0, 0, 0, 0], touch: touches[p.id] ?? 0, duck: ducked[p.id] ?? 0, miss: p.miss ?? 0,
        panel: on ? (G.panels[p.id] ?? []).map((k) => ({ k, label: word(k)[0] })) : [], glow: on ? hot.filter((h) => h.who === p.id).map((h) => h.i) : [],
        order: on && o ? { n: o.n, k: G.panels[o.who][o.i], text: word(G.panels[o.who][o.i])[1], left: Math.max(0, o.until - now), ms: o.ms, who: o.named ? P(o.who).name : null } : null }; }) };
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { hands: 0, voice: 0, miss: 0 })); Object.assign(G, { round: 1, lost: 0, loot: 0, won: false, record: false, phase: "intro" }); show(); }

  /* drawing */
  const ui = {};
  function frame() {
    app.className = "stage caper"; app.innerHTML = `<div class="place"></div><div class="glowred"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="cash"></div></div><div class="gang"></div>
    <div class="road"><div class="left"></div><div class="cones"></div><div class="cop">${police()}</div></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["place", "isl", "caption", "cash", "gang", "cop", "cones", "left", "glowred"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  function gang() { ui.gang.className = "gang n" + G.players.length; ui.gang.innerHTML = G.players.map((p, i) => `<div class="thief" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--d:${-i * 0.17}s"><div class="coon">${thief(COLORS[p.col])}</div><b>${esc(p.name)}</b></div>`).join(""); }
  const man = (id) => $$(".thief", ui.gang).find((e) => e.dataset.id === id);
  function meters() {
    const n = G.players.length, part = Math.min(1, G.done / (G.need || 1)), wide = n * (n > 5 ? 7.6 : 11), max = all(), left = Math.max(0, max - G.lost), at = Math.min(1, G.lost / max);
    ui.gang.style.left = `calc(var(--u)*${(3 + part * Math.max(10, 78 - wide)).toFixed(1)})`; ui.cash.textContent = money(G.loot); ui.left.innerHTML = t(left === 1 ? "h_left1" : "h_left", { n: `<b>${left}</b>` });
    ui.cones.innerHTML = Array.from({ length: max }, (_, i) => `<i class="${i >= left ? "off" : ""}"></i>`).join(""); ui.cop.style.left = `${86 - 64 * at}%`; ui.glowred.style.opacity = at > 0.5 ? (at - 0.4) * 0.9 : 0; app.classList.toggle("hotcops", left <= 3);
  }
  function scene() { ui.place.className = "place p" + G.round; ui.place.innerHTML = place(Math.min(ROOMS, G.round || 1)); }
  const pop = (id, html, bad) => { const e = man(id); if (!e) return; $(".pop2", e)?.remove(); e.insertAdjacentHTML("beforeend", `<div class="pop2 ${bad ? "bad" : ""}">${html}</div>`); };
  function lose(n = 1) { G.lost += n; meters(); ui.cop.classList.remove("jump"); void ui.cop.offsetWidth; ui.cop.classList.add("jump"); }

  /* what phones do: each sends all its counters, so a lost or late message can't lose a tap */
  function act(id, a) {
    if (a.kind !== "panel" || G.phase !== "play" || a.to !== String(G.deal) || a.n <= (lastN[id] ?? 0)) return;
    const s = parse(a.say); if (!s || !G.panels[id]) return; lastN[id] = a.n; sleepy[id] = 0; use(id, s.vals, s.touch, s.duck);
  }
  function use(id, vals, touch, duck) {
    const old = G.vals[id], moved = G.panels[id].map((_, i) => i).filter((i) => vals[i] > old[i]), touched = touch > (touches[id] ?? 0); G.vals[id] = vals; touches[id] = touch; ducked[id] = duck;
    if (ev) {
      if (ev.kind === "duck" && duck === ev.n && !ev.ok.includes(id)) { ev.ok.push(id); man(id)?.classList.add("down"); sfx("lock"); }
      if (ev.kind === "freeze" && touched && Date.now() > ev.warn && !ev.bad.includes(id)) { ev.bad.push(id); pop(id, "👀", true); say(t("h_moved", { a: nm(id) })); sfx("nope"); }
      return K.changed();
    }
    for (const i of moved) {
      const to = Object.keys(orders).find((k) => orders[k]?.who === id && orders[k].i === i);
      if (to) { const o = orders[to]; G.done++; G.loot += pay(G.round, (o.until - Date.now()) / o.ms); P(id).hands++; P(to).voice++; orders[to] = null; gap[to] = Date.now() + 700; sleepy[to] = 0; pop(id, pic(G.panels[id][i])); sfx("coin"); }
      else if (L().wrong && ++oops >= L().wrong) { oops = 0; lose(); pop(id, "🔊", true); say(t("h_noise")); sfx("nope"); }
    }
    if (moved.length) { meters(); K.changed(); }
  }

  /* the show */
  const show = () => K.play(async (wait) => {
    frame(); if (G.phase === "clear") G.round++; else if (G.phase === "play") G.loot = G.bank ?? 0; snd.playMusic("heist");
    while (G.round <= ROOMS) {
      orders = {}; gap = {}; ev = null; sleepy = {}; lastN = {}; ducked = {}; touches = {}; oops = 0; G.deal = 1 + Math.floor(Math.random() * 1e9); G.panels = deal(G.players.map((p) => p.id), ICONS, G.level);
      G.vals = Object.fromEntries(G.players.map((p) => [p.id, [0, 0, 0, 0]])); G.done = 0; G.bank = G.loot; G.need = goal(G.round, crew().length, G.level); G.phase = "intro"; let surprise = surpriseAt(G.round);
      scene(); gang(); meters(); ui.isl.textContent = t("h_room", { a: G.round, b: ROOMS }); say(""); K.changed(); sfx("horn");
      K.show(`<div class="banner job"><small>${ui.isl.textContent}</small><h2>${t("h_r" + G.round)}</h2>${G.round === 1 ? `<div class="steps"><div>${pic("red")}<b>1</b>${t("h_s1")}</div><div><span>📣</span><b>2</b>${t("h_s2")}</div><div><span>👆</span><b>3</b>${t("h_s3")}</div></div>` : `<p>${t("h_go" + G.round)}</p>`}</div>`, "intro"); await wait(G.round === 1 ? 8500 : 4000); K.show("");
      G.phase = "play"; say(t("h_shout")); K.changed();
      for (;;) {
        await wait(100); const now = Date.now(); if (G.lost >= all()) return finish(false, wait); if (G.done >= G.need && !ev) break;
        if (surprise !== null && !ev && G.done >= surprise * G.need) { surprise = null; startEvent(now); }
        if (ev) { runEvent(now); continue; }
        runOrders(now);
      }
      orders = {}; G.lost = Math.max(0, G.lost - 2); G.loot += 1000 * G.round; G.phase = "clear"; meters(); K.changed(); sfx("win"); say(t("h_clear", { n: money(1000 * G.round) })); app.classList.add("party2"); await wait(3400); app.classList.remove("party2"); G.round++;
    }
    return finish(true, wait);
  });
  function startEvent(now) {
    orders = {}; const kind = next; next = kind === "freeze" ? "duck" : "freeze"; const warn = now + WARN; ev = { n: ++seq, kind, warn, end: kind === "freeze" ? warn + HOLD : now + DUCK, ok: [], bad: [] };
    say(t(kind === "freeze" ? "h_freeze" : "h_duck")); app.classList.add("ev-" + kind); sfx("curse"); K.changed();
  }
  function runEvent(now) {
    if (ev.kind === "duck") for (const p of G.players) if (p.bot && !ev.ok.includes(p.id) && now > ev.end - DUCK + 1500) { ev.ok.push(p.id); man(p.id)?.classList.add("down"); }
    if (!(ev.kind === "duck" && G.players.every((p) => ev.ok.includes(p.id))) && now <= ev.end + GRACE) return;
    const bad = [...ev.bad, ...(ev.kind === "duck" ? awake(crew()).filter((p) => !ev.ok.includes(p.id)).map((p) => p.id) : [])];
    if (bad.length) { lose(G.level === 1 ? 1 : Math.min(2, bad.length)); bad.forEach((id) => pop(id, "👀", true)); } say(bad.length ? t("h_seen", { a: K.names(bad) }) : t("h_safe")); sfx(bad.length ? "nope" : "split");
    app.classList.remove("ev-freeze", "ev-duck"); $$(".down", app).forEach((e) => e.classList.remove("down")); ev = null; crew().forEach((p) => (gap[p.id] = now + 1500)); K.changed();
  }
  function runOrders(now) {
    let news = false; const hands = awake(G.players).map((p) => p.id);
    for (const { id } of awake(crew())) {
      const o = orders[id];
      if (o && now > o.until + GRACE) { const other = o.who; orders[id] = null; gap[id] = now + 900; P(id).miss = (P(id).miss ?? 0) + 1; sleepy[id] = (sleepy[id] ?? 0) + 1; if (!P(other).bot) sleepy[other] = (sleepy[other] ?? 0) + 1; lose(); pop(id, "✖", true); sfx("nope"); say(t("h_late", { a: nm(id), b: esc(word(G.panels[other][o.i])[0]) })); news = true; }
      else if (o) { const gone = 1 - (o.until - now) / o.ms; if (!o.named && gone > L().name) { o.named = true; news = true; } if (!o.glow && gone > L().glow) { o.glow = true; news = true; } }
      else if (now > (gap[id] ?? 0) && G.done + Object.values(orders).filter(Boolean).length < G.need) { const x = order(id, G.panels, Object.values(orders).filter(Boolean), hands); if (x) { const ms = windowMs(G.round, G.level); orders[id] = { ...x, n: ++seq, ms, until: now + ms, bot: now + 2500 + Math.random() * 3500 }; news = true; } }
    }
    for (const o of Object.values(orders)) if (o && P(o.who).bot && now > o.bot) { const v = [...G.vals[o.who]]; v[o.i]++; use(o.who, v, 0, 0); }
    if (news) K.changed();
  }
  async function finish(won, wait) { G.won = won; G.phase = "end"; orders = {}; ev = null; K.changed(); if (!won) { sfx("boom"); app.classList.add("caught"); say(t("h_bust")); await wait(2600); app.classList.remove("caught"); } podium(true); }
  function podium(isNew) {
    if (isNew && G.won) { const best = saved.get("hcBest2") ?? 0; G.record = G.loot > best; if (G.record) saved.set("hcBest2", G.loot); }
    G.phase = "podium"; G.round = Math.min(G.round, ROOMS); scene(); gang(); meters(); K.changed(); snd.playMusic(false); sfx(G.won ? "win" : "curse"); say(""); ui.isl.textContent = "";
    const top = (k) => { const m = Math.max(...G.players.map((p) => p[k])); return m ? { who: K.names(G.players.filter((p) => p[k] === m).map((p) => p.id)), m } : null; }, h = top("hands"), v = top("voice");
    K.show(`<div class="verdict haul ${G.won ? "won" : "imp"}"><div class="rac">${trio(G.won ? "" : "sad")}</div><h2>${t(G.won ? "h_win" : "h_lose")}</h2><p class="sum">${money(G.loot)}</p><p>${t(G.won ? (G.record ? "h_record" : "h_best") : "h_gone", { n: money(saved.get("hcBest2") ?? 0), a: G.round })}</p>${h ? `<p>👆 ${t("h_hands", { a: h.who, n: h.m })}</p>` : ""}${v ? `<p>📣 ${t("h_voice", { a: v.who, n: v.m })}</p>` : ""}
      <div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div></div>`, "podium");
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame(); scene(); gang(); meters();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium" || G.phase === "end") podium(G.phase === "end"); else show();
}
