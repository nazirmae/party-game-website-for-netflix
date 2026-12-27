import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { spud } from "./art.js"; import * as snd from "./sound.js";
import { createKit } from "./kit.js"; import { WORDS } from "./potato-words.js"; import { shuffle } from "./rules.js";
import { judge, norm, targets, pickTwist, fuse, voters, vetoed, places, FLIGHT, GRACE } from "./potato-rules.js";
const { sfx } = snd;

export function runPotato(app, room) {
  const K = createKit(app, room, {
    app: "potato", min: 2, how: ["hp1", "hp2", "hp3", "hp4"], others: ["pirates", "carnage"], option: { key: "lives", label: "lives", values: [1, 2, 3] },
    fresh: { lives: 2, twist: "plain", bombs: [], used: [], prompt: null, last: null, deny: {}, seen: [] }, player: { lives: 3, out: 0 },
    fast: () => K.G.phase === "play", frame, state, act, begin,
  });
  const { G, P, nm } = K; let seq = 0, tried = {};
  const alive = () => G.players.filter((p) => p.lives > 0), live = () => G.bombs.filter((b) => !b.gone), tname = () => (G.twist === "double" ? "double_b" : G.twist);
  function state() {
    const pl = places(G.players);
    return { twist: tname(), prompt: G.prompt?.q ?? "", deny: G.deny,
      bombs: live().map((b) => ({ n: b.n, holder: b.holder, fly: b.air > 0, to: targets(b, live(), G.players) })),
      last: G.last && !G.last.dead ? { n: G.last.n, by: G.last.by, text: G.last.text, can: voters(G.last, G.players), votes: G.last.votes } : null,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, lives: p.lives, place: pl[p.id] })) };
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { lives: G.lives, out: 0 })); G.round = 0; G.starter = null; game(); }

  /* drawing */
  const ui = {};
  function frame() {
    app.className = "stage hot"; app.innerHTML = `<div class="rays"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div></div></div>
    <div class="ring"></div><div class="mid"><h2></h2><div class="used"></div></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "ring", "mid", "used", "fx"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  const seat = (id) => $$(".seat", ui.ring).find((s) => s.dataset.id === id);
  const hearts = (p) => (p.lives > 0 ? "❤️".repeat(p.lives) : "💀");
  function ring() {
    const n = G.players.length;
    ui.ring.innerHTML = G.players.map((p, i) => { const a = (n === 2 ? Math.PI : Math.PI / 2) + (i / n) * 2 * Math.PI; return `<div class="seat ${p.lives > 0 ? "" : "dead"}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};left:${50 + 40 * Math.cos(a)}%;top:${58 + 27 * Math.sin(a)}%"><div class="face">${esc(p.av)}</div><div class="plate"><span>${esc(p.name)}</span></div><div class="hearts">${hearts(p)}</div></div>`; }).join("");
  }
  const chips = () => { ui.used.innerHTML = G.used.slice(-14).map((u) => `<span class="${u.bad ? "bad" : ""}">${esc(u.text)}</span>`).join(""); };
  const bombEl = (b) => $(`[data-b="${b.id}"]`, ui.fx);
  function place(b, ms = 0) {
    let e = bombEl(b); if (!e) { ui.fx.insertAdjacentHTML("beforeend", `<div class="spud" data-b="${b.id}"><div class="jig">${spud()}</div></div>`); e = bombEl(b); }
    const [X, Y] = K.mid($(".face", seat(b.holder))), end = `translate(${X}px,${Y}px) translate(-50%,-72%)`, a = b.at ?? [app.clientWidth / 2, -80];
    if (ms) e.animate([{ transform: `translate(${a[0]}px,${a[1]}px) translate(-50%,-72%) rotate(0)` }, { transform: `translate(${(a[0] + X) / 2}px,${Math.min(a[1], Y) - 90}px) translate(-50%,-72%) rotate(200deg) scale(1.3)` }, { transform: end + " rotate(360deg)" }], { duration: ms, easing: "ease-in-out" });
    e.style.transform = end; b.at = [X, Y];
  }
  const bubble = (id, text, bad) => { const s = seat(id); $(".bub", s)?.remove(); s.insertAdjacentHTML("beforeend", `<p class="bub ${bad ? "bad" : ""}">${esc(text)}</p>`); const b = s.lastChild; setTimeout(() => b.remove(), 2600); };
  addEventListener("resize", () => { if (!K.over && G.phase === "play") live().forEach((b) => place(b)); });

  /* what players do */
  function send(b, to) { b.n = ++seq; b.holder = to; b.air = FLIGHT; b.crit = 0; b.think = 0; sfx("throw"); place(b, FLIGHT); }
  function toss(b, text, to) {
    const by = b.holder, why = judge(text, G.used.map((u) => u.text), G.twist), ok = targets(b, live(), G.players);
    if (why) { G.deny[by] = { n: b.n, why, k: (G.deny[by]?.k ?? 0) + 1 }; bubble(by, text || "…", true); say(t({ dup: "hp_dup", letter: "hp_letter", short: "hp_short" }[why], { a: nm(by) })); sfx("nope"); return false; }
    if (!ok.includes(to)) to = shuffle(ok)[0]; if (!to) return false;
    G.used.push({ text, by }); chips(); bubble(by, text); b.from = by; send(b, to); G.last = { b: b.id, n: b.n, by, to, text, votes: [] }; delete G.deny[by]; say(""); return true;
  }
  function act(id, a) {
    if (G.phase !== "play") return;
    if (a.kind === "throw") {
      const b = live().find((x) => x.holder === id && x.n === a.n), key = `${a.n}/${a.k}`; if (!b || b.air > 0 || tried[id] === key) return;
      tried[id] = key; toss(b, a.say, a.to); K.changed();
    }
    if (a.kind === "nope" && G.last && !G.last.dead && G.last.n === a.n && !G.last.votes.includes(id) && voters(G.last, G.players).includes(id)) {
      G.last.votes.push(id); const L = G.last, b = live().find((x) => x.id === L.b);
      if (vetoed(L, G.players) && b?.n === L.n && P(L.by).lives > 0) { L.dead = true; G.used.findLast((u) => u.text === L.text).bad = true; chips(); sfx("nope"); say(t("hp_back", { a: nm(L.by) })); b.from = null; if (live().some((x) => x !== b && x.holder === L.by)) return K.changed(); send(b, L.by); }
      K.changed();
    }
  }
  function bot(b, now) {
    if (!P(b.holder).bot || b.air > 0) return; b.think ||= now + 1800 + Math.random() * 3800; if (now < b.think) return;
    b.think = now + 1500 + Math.random() * 2500; const ok = G.prompt.a.filter((w) => !judge(w, G.used.map((u) => u.text), G.twist));
    if (ok.length && Math.random() < 0.88) toss(b, shuffle(ok)[0], shuffle(targets(b, live(), G.players))[0]); else if (G.used.length && Math.random() < 0.5) toss(b, shuffle(G.used)[0].text, ""); K.changed();
  }

  /* the show */
  const game = () => K.play(async (wait) => {
    frame(); snd.playMusic("potato");
    while (alive().length > 1) {
      G.round++; G.twist = pickTwist(G.round, alive().length, G.twist); G.phase = "intro"; G.bombs = []; G.used = []; G.last = null; G.deny = {}; tried = {};
      const all = WORDS[getLang()]; if (all.every((p) => G.seen.includes(p.q))) G.seen = []; G.prompt = shuffle(all.filter((p) => !G.seen.includes(p.q) && (G.twist !== "no_s" || p.a.filter((x) => !/s/i.test(x)).length > 3)))[0] ?? shuffle(all)[0]; G.seen.push(G.prompt.q);
      ui.isl.textContent = t("round", { a: G.round }); ring(); chips(); $("h2", ui.mid).textContent = ""; ui.fx.innerHTML = ""; say(""); K.changed(); sfx("horn");
      K.show(`<div class="banner ${G.twist}"><small>${ui.isl.textContent}</small><h2>${t(tname())}</h2><p>${t(tname() + "_d")}</p></div>`, "intro"); await wait(3300); K.show("");
      $("h2", ui.mid).textContent = G.prompt.q; await wait(300);
      const starts = shuffle(alive().map((p) => p.id)); if (P(G.starter)?.lives > 0) starts.sort((a, b) => (b === G.starter) - (a === G.starter));
      G.bombs = starts.slice(0, G.twist === "double" ? 2 : 1).map((holder, id) => ({ id, n: ++seq, holder, from: null, air: 2600, left: fuse(G.twist, G.round) }));
      G.phase = "play"; G.bombs.forEach((b) => place(b, 1100)); say(t(G.bombs.length > 1 ? "hp_two" : "hp_has", { a: nm(G.bombs[0].holder) })); K.changed(); await burn(wait);
    }
    podium();
  });
  async function burn(wait) {
    let was = Date.now(), beat = 0; const t0 = was;
    while (live().length) {
      await wait(90); const now = Date.now(), dt = Math.min(400, now - was); was = now;
      // The ticking follows the clock everyone can feel, never the real fuse.
      const pace = Math.max(170, 760 - (now - t0) / 55); if (now - beat > pace) { beat = now; sfx("fuse"); app.style.setProperty("--pace", pace + "ms"); }
      for (const b of live()) {
        if (b.air > 0) { b.air -= dt; if (b.air <= 0) K.changed(); continue; }
        b.left -= dt; if (b.left > 0) { bot(b, now); continue; }
        if (!b.crit) { b.crit = now; bombEl(b)?.classList.add("crit"); }   // a beat for an answer already on its way
        if (P(b.holder).bot || now - b.crit > GRACE) { await boom(b, wait); was = Date.now(); }
      }
    }
  }
  async function boom(b, wait) {
    const p = P(b.holder); b.gone = true; if (G.last?.b === b.id) G.last.dead = true; p.lives--; G.starter = p.id; if (!p.lives) p.out = G.round + (G.bombs.filter((x) => x.gone).length - 1) / 10;
    K.changed(); sfx("boom"); bombEl(b)?.remove(); const s = seat(p.id); s.classList.add("boom"); s.insertAdjacentHTML("beforeend", `<i class="bang">💥</i>`); $(".hearts", s).textContent = hearts(p); app.classList.add("quake");
    say(t(p.lives ? "hp_boom" : "hp_out", { a: nm(p.id) })); await wait(2300); app.classList.remove("quake"); s.classList.remove("boom"); $(".bang", s)?.remove(); if (!p.lives) s.classList.add("dead"); await wait(200);
  }
  function podium() {
    G.phase = "podium"; G.bombs = []; K.changed(); snd.playMusic(false); sfx("win"); const pl = places(G.players), r = [...G.players].sort((a, b) => pl[a.id] - pl[b.id]);
    say(""); ui.isl.textContent = ""; ui.fx.innerHTML = "";
    K.show(`<h2>${t("hp_win", { a: nm(r[0].id) })}</h2><div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}"><div class="face">${esc(p.av)}</div><div><em>${pl[p.id]}</em><b>${esc(p.name)}</b></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl[p.id]}. ${esc(p.av)} ${esc(p.name)}`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % 8]}"></i>`);
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") { ring(); podium(); } else { seq = Date.now() % 1e9; game(); }
}
