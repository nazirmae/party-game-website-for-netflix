import { t } from "./i18n.js"; import { $, $$, esc, saved, COLORS } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js";
import { critter, ring, shark, heart } from "./last-art.js"; import { SET } from "./last-set.js"; import { hotPotato, potatoTurn } from "./last-potato.js"; import { ICON } from "./last-text.js"; import { SCORE, GROUP, KINDS, LIMIT, LOOK, make, value, valid, label, losers, best, next, pack } from "./last-rules.js";
const { sfx } = snd, MAXR = 30, GRACE = 5000, HURRY = 8000;

export function runLast(app, room) {
  const K = createKit(app, room, {
    app: "last", min: 2, how: ["xh1", "xh4", "xh2", "xh3"], option: { key: "hearts", label: "x_hearts", values: [2, 3, 4] },
    fresh: { hearts: 3, at: "new", kind: null, spec: {}, got: {}, bag: [], known: [], duel: false, pot: null }, player: { hp: 0, wins: 0, back: false, out: 0 },
    fast: () => G.phase === "play" || G.phase === "intro", frame, state, act, begin,
  });
  const { G, P, nm } = K; let end = 0, bots = {}; // The bag of challenges not played yet is kept on this screen, so the next night goes on with new ones.
  const ui = {}, alive = () => G.players.filter((p) => p.hp > 0), col = (id) => $$(".tower", ui.row).find((e) => e.dataset.id === id);
  function state() {
    // The number of animals stays on the big screen: phones only get the answers to choose from.
    const { dots, n, line, right, ...spec } = G.spec ?? {};
    return { kind: G.kind, pot: G.kind === "potato" && G.phase === "play" ? pot.state() : null, spec: G.phase === "play" ? spec : null, done: Object.keys(G.got ?? {}), hearts: G.hearts, players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, hp: p.hp, wins: p.wins, place: p.place ?? 0, res: G.phase === "score" ? G.kind === "potato" ? (p.lost ? "💥" : "😮‍💨") : label(G.kind, G.spec, G.got[p.id]) : "", lost: !!p.lost, up: !!p.up, top: !!p.top })) };
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { hp: G.hearts, wins: 0, back: false, out: 0, lost: false, up: false, top: false, place: 0 })); Object.assign(G, { round: 0, at: "new", got: {}, bag: [].concat(saved.get("gpLast") ?? G.bag ?? []).filter((k) => KINDS.includes(k)), kind: null, spec: {}, duel: false, pot: null, phase: "intro" }); show(); }
  function act(id, a) { if (G.kind === "potato") { if (G.phase === "play") pot.act(id, a); return; } if (a.kind !== "score" || G.phase !== "play" || G.got[id] || !valid(a.n)) return; take(id, { n: a.n, ok: a.k === 1 }); }
  function take(id, r) { G.got[id] = r; sfx("lock"); marks(); K.changed(); }

  /* drawing */
  function frame() {
    app.className = "stage tide"; app.innerHTML = `<div class="sun3"></div><div class="cloud3 q1"></div><div class="cloud3 q2"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="ls-t" hidden></div></div><div class="ls-q"></div><div class="row2"></div><div class="fin2">${shark()}</div><div class="waves"></div><div class="tags"></div><div class="swarm" hidden></div><div class="overlay" hidden></div>`;
    for (const [k, c] of [["isl", "isl"], ["caption", "caption"], ["clock", "ls-t"], ["ask", "ls-q"], ["row", "row2"], ["tags", "tags"], ["swarm", "swarm"], ["fin", "fin2"]]) ui[k] = $("." + c, app); K.tools();
  }
  // The day goes by as the game goes on: morning, sunset, night, storm. The sun shows what is being played.
  const sky = () => { app.dataset.sky = Math.min(3, Math.floor(Math.max(0, G.round - 1) / 4)); $(".sun3", app).textContent = G.phase === "podium" || !G.round ? "" : ICON[G.kind] ?? ""; };
  const say = (h) => (ui.caption.innerHTML = h ? `<p>${h}</p>` : "");
  function towers() {
    ui.row.className = "row2 n" + G.players.length; ui.tags.className = "tags n" + G.players.length;
    ui.row.innerHTML = G.players.map((p, i) => `<div class="tower" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--d:${-i * 0.23}s"><div class="body2"><div class="who2">${critter(COLORS[p.col], p.col)}</div>${ring()}</div><div class="pole"></div></div>`).join("");
    ui.tags.innerHTML = G.players.map((p) => `<div style="--c:${COLORS[p.col]}"><b>${esc(p.name)}</b><span data-hp="${esc(p.id)}"></span></div>`).join(""); levels();
  }
  function levels() { for (const p of G.players) { const e = col(p.id); if (!e) continue; e.style.setProperty("--h", p.hp / Math.max(G.hearts, 1)); e.classList.toggle("sunk", G.phase !== "lobby" && !p.hp); $(`[data-hp="${CSS.escape(p.id)}"]`, ui.tags).innerHTML = G.phase === "lobby" ? "" : p.hp ? Array.from({ length: G.hearts }, (_, i) => heart(i < p.hp)).join("") : "🛟"; } }
  const bubble = (id, h, cls = "") => { const e = col(id), b = $(".body2", e); if (!b) return; $(".bub3", b)?.remove(); if (h) b.insertAdjacentHTML("afterbegin", `<div class="bub3 ${cls}">${h}</div>`); };
  function marks() { for (const p of G.players) bubble(p.id, G.phase === "play" ? (G.got[p.id] ? "✅" : "…") : "", "small2"); }

  const pot = hotPotato(K, app, { say: (h) => say(h), bubble: (...a) => bubble(...a), levels: () => levels(), col, bite: (on) => ui.fin.classList.toggle("bite", on) });

  /* the show */
  const show = () => K.play(async (wait) => {
    frame(); towers(); snd.playMusic("last");
    for (;;) {
      ui.isl.textContent = G.round ? t("x_round", { n: G.round }) : ""; sky();
      if (G.at === "new") {
        if (alive().length < 2 || G.round >= MAXR) return podium(true);
        G.round++; const hot = potatoTurn(G.round); if (hot) { G.kind = "potato"; G.spec = {}; } else { [G.kind, G.bag] = next(G.bag, G.kind); saved.set("gpLast", G.bag); G.spec = make(G.kind, G.round > 8 ? 2 : G.round > 4 ? 1 : 0); } sky(); G.got = {}; G.players.forEach((p) => { p.lost = p.up = p.top = false; }); if (hot) pot.deal(); G.at = "intro"; G.phase = "intro";
        ui.isl.textContent = t("x_round", { n: G.round }); say(""); K.changed();
        if (alive().length === 2 && G.players.length > 2 && !G.duel) { G.duel = true; sfx("horn"); K.show(`<div class="banner x-duel"><h2>${t("x_duel")}</h2><p>${K.names(alive().map((p) => p.id))}</p></div>`, "intro"); await wait(2800); }
      }
      if (G.at === "intro") {
        G.phase = "intro"; K.changed(); sfx("horn"); const first = !G.known.includes(G.kind); if (first) G.known.push(G.kind);
        K.show(`<div class="banner x-${G.kind} xg-${GROUP[G.kind]}"><div class="x-ic">${ICON[G.kind] ?? "⚡"}</div><small>${t("x_round", { n: G.round })}</small><h2>${t("x_" + G.kind)}</h2><p>${ask()}</p>${G.kind === "potato" && G.pot.twist !== "plain" ? `<p class="lz-rule">${t(pot.rule())}: ${t(pot.rule() + "_d")}</p>` : ""}</div>`, "intro"); await wait(G.kind === "potato" ? 4600 : first ? 4200 : 2800); K.show(""); G.at = "play";
      }
      if (G.kind === "potato") { G.phase = "play"; ui.ask.innerHTML = esc(G.pot.q); K.changed(); await pot.run(wait); ui.ask.innerHTML = ""; G.phase = "score"; G.at = "new"; K.changed(); continue; }
      if (G.at === "play") {
        G.phase = "play"; end = Date.now() + LIMIT[G.kind] + GRACE; bots = {}; G.players.filter((p) => p.bot).forEach((p) => (bots[p.id] = Date.now() + 2500 + Math.random() * 4500)); ui.ask.innerHTML = ask(); say(t("x_phones")); marks(); K.changed();
        if (G.kind === "count") { ui.swarm.innerHTML = G.spec.dots.map((d) => `<i style="left:${d.x}%;top:${d.y}%">${d.e}</i>`).join(""); ui.swarm.hidden = false; say(t("x_look")); await wait(LOOK); ui.swarm.hidden = true; say(t("x_phones")); }
        if (G.kind === "parade") { ui.swarm.innerHTML = ""; ui.swarm.classList.add("march"); ui.swarm.hidden = false; say(t("x_look2")); await wait(700); for (const e of G.spec.line) { ui.swarm.innerHTML = `<i>${e}</i>`; sfx("tap"); await wait(1150); } ui.swarm.hidden = true; ui.swarm.classList.remove("march"); say(t("x_phones")); }
        ui.clock.hidden = false; let tick = 0;
        for (;;) {
          const now = Date.now(), left = G.players.filter((p) => !G.got[p.id]); if (!left.length || now > end) break; if (left.length === 1 && G.players.length > 1 && !(G.kind in SCORE)) end = Math.min(end, now + HURRY);
          for (const p of left) if (p.bot && now > bots[p.id]) take(p.id, fake()); const s = Math.ceil((end - now) / 1000); ui.clock.textContent = s; if (s < 6 && s !== tick) { tick = s; sfx("tick"); } await wait(150);
        }
        ui.clock.hidden = true; settle(); G.at = "score";
      }
      G.phase = "score"; K.changed(); ui.ask.innerHTML = G.kind === "stop" ? t("x_was", { n: G.spec.target / 1000 + " s" }) : G.kind === "count" ? t("x_was", { n: `${G.spec.n} ${G.spec.e}` }) : G.kind === "parade" ? t("x_was", { n: G.spec.right }) : t("x_" + G.kind); say("");
      for (const p of G.players) bubble(p.id, label(G.kind, G.spec, G.got[p.id])); sfx("split"); await wait(1700);
      const top = G.players.filter((p) => p.top), lost = G.players.filter((p) => p.lost), up = G.players.filter((p) => p.up);
      top.forEach((p) => { $(".bub3", col(p.id))?.classList.add("gold2"); col(p.id).classList.add("yay"); }); if (top.length) { sfx("coin"); say(t(top.length > 1 ? "x_bests" : "x_best", { a: K.names(top.map((p) => p.id)) })); } await wait(1400);
      if (lost.length) { lost.forEach((p) => { $(".bub3", col(p.id))?.classList.add("bad2"); col(p.id).classList.add("ouch"); }); sfx("crash"); const dead = lost.filter((p) => !p.hp); levels(); if (dead.length) { ui.fin.classList.add("bite"); setTimeout(() => sfx("boom"), 300); } say(dead.length ? t(dead.length > 1 ? "x_falls" : "x_fall", { a: K.names(dead.map((p) => p.id)) }) : t(lost.length > 1 ? "x_loses" : "x_lose", { a: K.names(lost.map((p) => p.id)) })); } else { levels(); say(t("x_safe")); }
      await wait(2300); if (up.length) { up.forEach((p) => col(p.id).classList.add("yay")); sfx("win"); say(t("x_back", { a: K.names(up.map((p) => p.id)) })); await wait(2300); }
      ui.fin.classList.remove("bite"); $$(".tower", app).forEach((e) => e.classList.remove("yay", "ouch")); G.players.forEach((p) => bubble(p.id, "")); ui.ask.innerHTML = ""; G.at = "new";
    }
  });
  const ask = () => t("x_" + G.kind + "_d", { n: G.kind === "stop" ? G.spec.target / 1000 : G.spec.goal >= 1000 ? G.spec.goal / 1000 : G.spec.e ?? "" });
  function fake() {
    const r = Math.random(), q = G.spec; if (r < 0.08) return { n: 0, ok: false }; if (SET[G.kind]) { const [a, b] = SET[G.kind].bot; return { ok: true, n: Math.floor(a + Math.random() * (b - a)) }; }
    return { ok: true, n: { tap: () => 22 + r * 25, stop: () => q.target + (r - 0.5) * 1800, green: () => 280 + r * 400, balloon: () => q.pop * (0.4 + r * 0.55), count: () => pack(q.n + Math.round((r - 0.5) * 4), 3000 + r * 3000), mole: () => 3 + Math.round(r * 7), catch: () => 3 + Math.round(r * 7), jump: () => 3000 + r * 16000, stack: () => Math.round(2 + r * 9) * 1000 + 300, aim: () => 150 + r * 130, follow: () => 300 + r * 600, brake: () => 600 + r * 370, eye: () => 260 + r * 36, cups: () => pack(1 + Math.round(r * 2), 2000 + r * 3000), parade: () => pack(r < 0.6 ? q.opts.indexOf(q.right) : 0, 6000 + r * 4000), simon: () => pack(q.seq.length - (r > 0.6 ? 2 : 0), 3000 + r * 4000) }[G.kind]?.() ?? 5000 + r * 7000 };
  }
  // Everything that changes hearts happens here in one go, so a reload can't take them twice.
  function settle() {
    for (const r of Object.values(G.got)) r.n = Math.round(r.n);
    const vals = Object.fromEntries(G.players.map((p) => [p.id, value(G.kind, G.spec, G.got[p.id])])), top = best(G.players.map((p) => p.id), vals), live = alive().map((p) => p.id), hit = losers(live, vals), wipe = hit.length === live.length && live.every((id) => P(id).hp === 1);
    top.forEach((id) => { P(id).top = true; P(id).wins++; });
    if (!wipe) hit.forEach((id) => { const p = P(id); p.hp--; p.lost = true; if (!p.hp) p.out = G.round; });
    if (top.length === 1 && !live.includes(top[0]) && !P(top[0]).back) Object.assign(P(top[0]), { back: true, up: true, hp: 1, out: 0 });
  }
  function podium(isNew) {
    if (isNew) { const rank = (p) => (p.hp ? 1000 + p.hp : p.out), l = G.players; l.forEach((p) => (p.place = 1 + l.filter((q) => rank(q) > rank(p)).length)); }
    G.phase = "podium"; G.at = "new"; K.crown(G.players.filter((p) => p.place === 1).map((p) => p.id)); frame(); towers(); K.changed(); snd.playMusic(false); sfx("win");
    const r = [...G.players].sort((a, b) => a.place - b.place), top = r.filter((p) => p.place === 1), m = Math.max(...r.map((p) => p.wins)), stars = r.filter((p) => p.wins === m);
    K.show(`<h2>${t(top.length > 1 ? "x_wins" : "x_win", { a: K.names(top.map((p) => p.id)) })}</h2>${m ? `<p class="twins">⚡ ${t("x_mostwins", { a: K.names(stars.map((p) => p.id)), n: m })}</p>` : ""}<div class="pod">${[r[1], r[0], r[2]].filter(Boolean).map((p) => `<div class="step s${p === r[0] ? 1 : p === r[1] ? 2 : 3}" style="--c:${COLORS[p.col]}">${critter(COLORS[p.col], p.col)}<div><em>${p.place}</em><b>${esc(p.name)}</b><span>⚡ ${p.wins}</span></div></div>`).join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${p.place}. ${esc(p.name)}`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame(); towers(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
