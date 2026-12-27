// Greedy Pirates on the big screen: a voyage where every stop is a different game. The rules live in pirates-rules.js.
import { t, list } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { scene, frontWave, chest } from "./art.js";
import { shuffle, makeChests, resolve, botPick, RAIDS, GUARDS } from "./rules.js"; import * as R from "./pirates-rules.js"; import { boat, buccaneer, parrot, kraken, cove, crate, mouth, STOP_ICON } from "./pirates-art.js";
const { sfx } = snd, SECS = { chests: 25, cave: 11, kraken: 25, coves: 25, share: 45, vote: 15, cargo: 15, open: 25, dig: 18 };

export function runPirates(app, room) {
  if (room.game && room.game.ver !== 2) room = { ...room, game: null }; // a night saved by the old version
  const K = createKit(app, room, {
    app: "pirates", min: 2, how: ["ph1", "ph2", "ph3", "ph4"], option: { key: "rounds", label: "p_len", values: [5, 7, 10] },
    fresh: { ver: 2, rounds: 7, plan: [], at: "next", step: 0, ans: {}, who: [], ctx: {}, seen: [] }, player: { gold: 0, was: 0, raids: RAIDS, guards: GUARDS }, frame, state, act, begin,
    fast: () => G.phase === "cave",
  });
  const { G, P, nm, names } = K, ui = {}, ids = () => G.players.map((p) => p.id), top = () => Math.max(...G.players.map((p) => p.gold)); let end = 0, secs = 1;
  // One name or many: Spanish needs a different verb.
  const tn = (k, who, v) => t(who.length > 1 ? k + "s" : k, { a: names(who), ...v });
  const stop = () => G.plan[G.round - 1] ?? { kind: "chests", twist: "calm" }, title = (s) => (s.kind === "chests" ? s.twist : s.kind);
  function state() {
    return { step: G.step, secs, left: Math.max(0, end - Date.now()), time: secs * 1000, who: G.who, done: Object.keys(G.ans), stop: title(stop()), ctx: G.phase in SECS ? G.ctx : {},
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, gold: p.gold, raids: p.raids, guards: p.guards, place: 1 + G.players.filter((q) => q.gold > p.gold).length })) };
  }
  function begin() {
    G.players.forEach((p) => Object.assign(p, { gold: 0, was: 0, raids: RAIDS, guards: GUARDS })); Object.assign(G, { round: 0, at: "next", plan: R.chart(G.rounds, G.players.length, G.seen), order: shuffle(ids()), turn: 0, base: null });
    G.seen = G.plan.map((s) => s.kind).filter((k) => k !== "chests"); voyage();
  }

  /* drawing */
  function frame() {
    app.className = "stage pz"; app.innerHTML = `${scene()}<div class="pz-bg"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><div class="pz-mid"></div><div class="fleet"></div>${frontWave()}<div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "clock", "fleet", "fx"]) ui[k] = $("." + k, app); ui.mid = $(".pz-mid", app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  function fleet(moods = {}) {
    const best = top(); ui.fleet.className = "fleet n" + G.players.length;
    ui.fleet.innerHTML = G.players.map((p, i) => `<div class="boat" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--d:${-i * 0.7}s;--i:${i}"><div class="bob">${best > 0 && p.gold === best ? `<i class="crown">👑</i>` : ""}<i class="mark">✔</i>${boat(COLORS[p.col], p.av, moods[p.id])}</div><div class="plate"><span>${esc(p.name)}</span><b>${p.gold}</b></div></div>`).join("");
  }
  const ship = (id) => $$(".boat", ui.fleet).find((b) => b.dataset.id === id), hull = (id) => $(".ship", ship(id));
  const mood = (who, m, ms = 2400) => who.forEach((id) => { const a = $(".actor", ship(id)); a.classList.remove("evil", "sad", "shock"); a.classList.add(m); setTimeout(() => a.classList.remove(m), ms); });
  const tok = (id, more = "") => `<span class="pz-tok" data-t="${esc(id)}" style="--c:${COLORS[P(id).col]}">${buccaneer(P(id).av, more)}</span>`;
  function fly(from, to, html, cls, ms, lift = 60) {
    const [x, y] = K.mid(from), [X, Y] = K.mid(to), e = document.createElement("div"); e.className = cls; e.innerHTML = html; ui.fx.append(e);
    return e.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - lift}px) translate(-50%,-50%)` }, { transform: `translate(${X}px,${Y}px) translate(-50%,-50%)` }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished.then(() => e.remove(), () => {});
  }
  const coins = (from, to, n = 7) => { for (let i = 0; i < n; i++) setTimeout(() => from.isConnected && to.isConnected && fly(from, to, "", "coin", 550), i * 60); };
  function bump(id, d) {
    const b = ship(id), n = $(".plate b", b), from = +n.textContent, t0 = performance.now(); b.insertAdjacentHTML("beforeend", `<i class="pop ${d < 0 ? "minus" : ""}">${d < 0 ? "−" : "+"}${Math.abs(d)}</i>`); const pop = b.lastChild; setTimeout(() => pop.remove(), 1600);
    (function f(now) { const k = Math.min(1, Math.max(0, now - t0) / 600); n.textContent = Math.round(from + d * k); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  // Every coin moves through here: nobody ever goes below zero, and faces follow the money.
  function pay(deltas, from) {
    const real = {}; for (const [id, d] of Object.entries(deltas)) { const p = P(id); if (!p) continue; const was = p.gold; p.gold = Math.max(0, was + d); real[id] = p.gold - was; if (real[id]) bump(id, real[id]); if (d > 0 && from) coins(from, hull(id)); }
    const won = Object.keys(real).filter((id) => real[id] > 0), lost = Object.keys(deltas).filter((id) => deltas[id] < 0); mood(won, "evil"); mood(lost, "sad"); if (won.length) sfx("coin"); else if (lost.length) sfx("curse"); K.changed(); return real;
  }

  /* asking phones */
  function allowed(id, a) {
    const c = G.ctx, n = Number(a.to), nums = String(a.say).split(",").map(Number);
    if (G.phase === "chests") { const p = P(id); return a.to === "guard" ? p.guards > 0 && "guard" : /^c\d$/.test(a.to) ? +a.to[1] < c.chests.length && a.to : p.raids > 0 && a.to !== id && P(a.to) && a.to; }
    if (G.phase === "cave") return ["in", "out"].includes(a.to) && a.to;
    if (G.phase === "kraken") return Number.isInteger(n) && n >= 0 && n <= R.SEA && n % 10 === 0 && String(n);
    if (G.phase === "coves") return nums.length === 2 && nums.every((x) => Number.isInteger(x) && x >= 0 && x < c.n) && nums[0] !== nums[1] && nums[0] !== c.used[id] && nums.join();
    if (G.phase === "share") return R.readShare(a.say, c.crew, c.pot) && String(a.say);
    if (G.phase === "vote") return ["yes", "no"].includes(a.to) && a.to;
    if (G.phase === "cargo") return ["fruit", "gold"].includes(a.to) && a.to;
    if (G.phase === "open") return nums.length === c.k && new Set(nums).size === c.k && nums.every((x) => c.crew[x]) && nums.map((x) => c.crew[x]).join();
    if (G.phase === "dig") return Number.isInteger(n) && n >= 0 && n < R.BEACH.w * R.BEACH.h && !c.holes.some((h) => h.at === n) && String(n);
  }
  function act(id, a) { if (a.kind !== "do" || !(G.phase in SECS) || a.n !== G.step || !G.who.includes(id) || G.ans[id]) return; const v = allowed(id, a); if (v) lock(id, v); }
  function lock(id, v) { G.ans[id] = v; ship(id)?.classList.add("in"); sfx("lock"); K.changed(); }
  function botAnswer(id) {
    const p = P(id); if (G.phase !== "chests") return R.botMove(G.phase, id, G.ctx);
    const k = botPick(p, G.players, G.chests, stop().twist, G.round); return k.kind === "chest" ? "c" + k.to : k.kind === "guard" ? "guard" : k.to;
  }
  async function ask(phase, who, ctx, wait) {
    Object.assign(G, { phase, who, ctx, ans: {}, step: G.step + 1 }); secs = SECS[phase]; end = Date.now() + secs * 1000; $$(".boat.in", ui.fleet).forEach((b) => b.classList.remove("in")); $$(".boat", ui.fleet).forEach((b) => b.classList.toggle("pz-off", !who.includes(b.dataset.id))); K.changed();
    const quick = phase === "cave" ? 2500 : 6500, bots = who.filter((id) => P(id).bot).map((id) => ({ id, at: Date.now() + 1200 + Math.random() * quick })); ui.clock.hidden = false; let was = -1;
    while (Date.now() < end + 1500 && !who.every((id) => G.ans[id])) {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s && s <= 5) sfx("tick"); }
      for (const b of bots) if (!G.ans[b.id] && Date.now() > b.at) lock(b.id, botAnswer(b.id));
      await wait(150);
    }
    ui.clock.hidden = true; const out = { ...G.ans }; G.phase = "show"; G.step++; G.who = []; G.ans = {}; K.changed(); await wait(350); $$(".boat", ui.fleet).forEach((b) => b.classList.remove("in", "pz-off")); return out;
  }

  /* the stops */
  const PLAY = {
    async chests(wait) {
      const { twist } = stop(), draw = () => { ui.mid.innerHTML = `<div class="chests">${G.chests.map((c, i) => `<div class="chest ${c.fog ? "fog" : ""}" style="--i:${i}"><div class="who"></div>${chest()}<b class="val">${c.fog ? "?" : c.v}</b><small>${i + 1}</small></div>`).join("")}</div>`; };
      G.chests = makeChests(G.players.length, twist); draw(); say(t("p_pick"));
      const ans = await ask("chests", ids(), { chests: G.chests.map((c) => (c.fog ? null : c.v)) }, wait), cards = $$(".chest", ui.mid);
      const picks = Object.fromEntries(Object.entries(ans).map(([id, a]) => [id, /^c\d$/.test(a) ? { kind: "chest", to: a[1] } : a === "guard" ? { kind: "guard", to: "" } : { kind: "raid", to: a }])), { events, asleep } = resolve(G.players, G.chests, picks, twist);
      say(t("p_reveal")); sfx("horn"); await wait(700);
      for (const [id, k] of Object.entries(picks)) { const p = P(id); if (k.kind === "raid") p.raids--; else if (k.kind === "guard") p.guards--; else { const c = cards[+k.to]; fly(hull(id), c, tok(id), "flyer", 900).then(() => $(".who", c)?.insertAdjacentHTML("beforeend", tok(id))); } }
      await wait(1500); cards.forEach((c, i) => { if (!events.some((e) => e.chest === i)) c.classList.add("dim"); });
      if (!events.length) { say(t("p_none")); await wait(2000); }
      for (const e of events) {
        const a = names(e.who), n = Math.abs(e.deltas[0]?.[1] ?? 0), d = Object.fromEntries(e.deltas);
        if (e.chest != null) {
          const c = cards[e.chest]; c.classList.add("now"); $(".val", c).textContent = G.chests[e.chest].v; await wait(600);
          if (e.t === "take" || e.t === "split") { c.classList.add("open"); say(t("p_" + e.t, { a, n })); pay(d, c); }
          if (e.t === "clash") { c.classList.add("clash"); sfx("crash"); mood(e.who, "shock"); say(t("p_clash", { a })); }
          if (e.t === "curse") { c.classList.add("cursed"); say(t(e.who.length > 1 ? "p_curses" : "p_curse", { a, n: e.who.length > 1 ? G.chests[e.chest].v : n })); pay(d); sfx("curse"); }
          await wait(1900); c.classList.remove("now"); c.classList.add("done");
        } else {
          const T = ship(e.target), b = nm(e.target); if (e.t !== "guard") { e.who.forEach((id) => fly(hull(id), hull(e.target), "", "ball", 650)); sfx("boom"); await wait(650); }
          T.classList.add(["raid", "tangle"].includes(e.t) ? "hit" : "shield"); if (e.t === "raid" && n) coins(hull(e.target), hull(e.who[0]));
          say(t(e.t === "raid" && !n ? "p_raid0" : "p_" + e.t, { a, b, n: e.t === "blocked" && e.who.length > 1 ? 40 : n })); pay(d); if (e.t === "blocked") sfx("block"); await wait(2200); T.classList.remove("hit", "shield");
        }
      }
      if (asleep.length) { say(tn("p_asleep", asleep)); await wait(1500); }
    },
    async cave(wait) {
      const deck = R.caveDeck(), seen = [], out = []; let inside = ids(), bag = 0, gems = 0;
      ui.mid.innerHTML = `<div class="pz-cave">${mouth()}<div class="pz-cards"></div><div class="pz-purse"><b>0</b><span></span></div><div class="pz-in"></div></div>`; const row = $(".pz-cards", ui.mid), people = $(".pz-in", ui.mid), purse = $(".pz-purse", ui.mid);
      const crowd = () => { people.innerHTML = inside.map((id) => tok(id)).join(""); purse.innerHTML = `<b>${bag}</b><span>${gems ? `💎 ${gems}` : ""}</span>`; G.players.forEach((p) => ship(p.id).classList.toggle("pz-away", inside.includes(p.id))); }; crowd();
      for (const [i, c] of deck.entries()) {
        await wait(500); const falls = R.caveFalls(c, seen); row.insertAdjacentHTML("beforeend", `<div class="pz-card ${c.t} ${falls ? "end" : ""}">${c.t === "gold" ? `<i>🪙</i><b>+${c.v}</b>` : c.t === "gem" ? `<i>💎</i><b>${c.v}</b>` : `<i>${c.d}</i>`}</div>`); sfx("throw"); await wait(700);
        if (falls) { $(".pz-cave", ui.mid).classList.add("fall"); sfx("boom"); $$(".actor", people).forEach((a) => a.classList.add("shock")); say(t(inside.length > 1 ? "p_fall" : "p_fall1", { d: c.d, a: names(inside) })); await wait(3400); break; }
        if (c.t === "gold") { bag += c.v; say(t("p_gold", { n: c.v })); sfx("coin"); } else if (c.t === "gem") { gems += c.v; say(t("p_gem", { n: c.v })); sfx("split"); } else { seen.push(c.d); say(t("p_warn", { d: c.d })); sfx("nope"); }
        crowd(); if (i === 0) { await wait(1300); continue; } await wait(1500);
        const last = i === deck.length - 1; if (!last) say(t("p_choose"));
        const a = last ? {} : await ask("cave", inside, { bag, gems, seen, inside }, wait), go = inside.filter((id) => last || a[id] !== "in");
        if (!go.length) { say(t("p_stay")); sfx("drum"); await wait(1200); continue; }
        const r = R.caveLeave(bag, gems, go), had = gems; gems = r.gems; inside = inside.filter((id) => !go.includes(id)); out.push(...go); crowd();
        say(go.length === 1 && had ? t("p_gems", { a: names(go), n: bag + had }) : tn(last ? "p_deep" : "p_left", go, { n: bag })); pay(r.deltas, people); await wait(2300);
        if (!inside.length) break;
      }
      G.players.forEach((p) => ship(p.id).classList.remove("pz-away"));
    },
    async kraken(wait) {
      const need = R.hunger(G.players.length); ui.mid.innerHTML = `<div class="pz-sea">${kraken()}<div class="pz-belly"><u></u><b>0 / ${need}</b></div></div>`; say(t("p_feed", { n: need }));
      const a = await ask("kraken", ids(), { need, purse: R.SEA }, wait), given = Object.fromEntries(ids().map((id) => [id, Number(a[id] ?? 0)])), r = R.feed(given), beast = $(".beast", ui.mid), bar = $(".pz-belly", ui.mid); let sum = 0;
      say(t("p_reveal")); for (const id of shuffle(ids())) { const n = given[id]; sum += n; if (n) for (let i = 0; i < n / 10; i++) setTimeout(() => ship(id) && fly(hull(id), beast, "", "coin", 600), i * 70); await wait(n ? 520 : 200); $("u", bar).style.width = Math.min(100, (sum / need) * 100) + "%"; $("b", bar).textContent = `${sum} / ${need}`; sfx("tick"); }
      say(t("p_total", { n: r.total })); sfx("drum"); await wait(2200); G.players.forEach((p) => ship(p.id).insertAdjacentHTML("beforeend", `<em class="pz-gave">${given[p.id]}</em>`));
      if (r.fed) { bar.classList.add("ok"); say(t(r.heroes.length > 1 ? "p_feds" : "p_fed", { a: names(r.heroes), n: r.heroes.length > 1 ? 30 : 60 })); sfx("win"); $(".pz-kraken", ui.mid).classList.add("full"); await wait(600); pay(r.deltas, beast); await wait(3800); }
      else { bar.classList.add("no"); say(t("p_eat", { a: names(r.eaten) })); $(".pz-kraken", ui.mid).classList.add("rage"); r.eaten.forEach((id) => ship(id).classList.add("pz-eaten")); sfx("crash"); mood(r.eaten, "shock", 4500); await wait(1500); pay(r.deltas); sfx("boom"); await wait(3300); }
    },
    async coves(wait) {
      const n = R.coveCount(G.players.length); let used = {};
      for (let v = 1; v <= R.VOLLEYS; v++) {
        ui.mid.innerHTML = `<div class="pz-coves n${n}">${Array.from({ length: n }, (_, i) => `<div class="pz-cove">${cove()}<b>${i + 1}</b><div class="who"></div></div>`).join("")}</div>`; say(`${t("p_volley", { a: v })} · ${t("pn_coves")}`);
        const a = await ask("coves", ids(), { n, used }, wait), picks = Object.fromEntries(Object.entries(a).map(([id, s]) => [id, s.split(",").map(Number)])), r = R.volley(picks, ids()), spots = $$(".pz-cove", ui.mid);
        say(t("p_fire")); sfx("horn"); await wait(900); for (const id in picks) $(".who", spots[picks[id][0]]).insertAdjacentHTML("beforeend", tok(id)); await wait(1300);
        for (const h of r.hits) { const c = spots[h.at]; await Promise.race([fly(hull(h.id), $("svg", c), "", "ball", 600, 130), wait(650)]); await wait(20); c.classList.remove("bang", "splash"); void c.offsetWidth; c.classList.add(h.sunk.length ? "bang" : "splash"); sfx(h.sunk.length ? "boom" : "throw"); say(t(h.sunk.length ? "p_hit" : "p_miss", { a: nm(h.id), b: names(h.sunk) })); h.sunk.forEach((x) => { const k = $$(".pz-tok", c).find((e) => e.dataset.t === x); k?.classList.add("sunk"); }); await wait(h.sunk.length ? 1500 : 650); }
        if (!r.hits.some((h) => h.sunk.length)) say(t("p_dry")); pay(r.deltas); await wait(2600); used = Object.fromEntries(Object.entries(picks).map(([id, [h]]) => [id, h]));
      }
    },
    async mutiny(wait) {
      const crew = shuffle(ids()), all = [...crew]; let done = false;
      for (let i = 0; i < Math.min(3, all.length - 1) && !done; i++) {
        const cap = all[i], pot = R.loot(all.length, i), team = [cap, ...crew.filter((x) => x !== cap)];
        const table = (s, votes) => { ui.mid.innerHTML = `<div class="pz-table"><div class="pz-cap">${tok(cap, "evil")}<b>${t("p_captain")}</b></div><div class="pz-parts">${s ? team.map((id) => `<div class="pz-part ${votes?.[id] ?? ""}" style="--c:${COLORS[P(id).col]}">${tok(id)}<b>${s[id]}</b><span>${esc(P(id).name)}</span></div>`).join("") : `<div class="pz-pile"><i></i><b>${pot}</b></div>`}</div></div>`; };
        table(); if (i) { say(t("p_shrink", { n: pot })); await wait(1900); } say(t("p_share", { a: nm(cap), n: pot }));
        const a = await ask("share", [cap], { crew: team, pot, cap }, wait), share = R.readShare(a[cap] ?? "", team, pot) ?? R.evenShare(team, pot); table(share); sfx("split"); await wait(1200); say(t("p_vote"));
        const v = await ask("vote", team.filter((x) => x !== cap), { crew: team, pot, cap, share }, wait), votes = Object.fromEntries(team.map((id) => [id, id === cap ? "yes" : v[id] ?? "yes"])); sfx("drum"); await wait(1600); table(share, votes);
        if (R.passes(Object.values(votes).filter((x) => x === "yes").length, team.length)) { done = true; say(t("p_ok", { a: nm(cap) })); pay(share, $(".pz-parts", ui.mid)); await wait(3600); }
        else { say(t("p_plank", { a: nm(cap), n: 30 })); ship(cap).classList.add("pz-eaten"); $(".pz-cap", ui.mid).classList.add("plank"); pay({ [cap]: -30 }); sfx("boom"); await wait(3200); crew.splice(crew.indexOf(cap), 1); }
      }
      if (!done) { say(t("p_nobody")); sfx("nope"); await wait(2600); }
    },
    async customs(wait) {
      const here = G.order.filter(P), boss = here[(G.turn ?? 0) % here.length], crew = ids().filter((x) => x !== boss), k = R.openings(crew.length); G.order = here.length === G.players.length ? here : ids(); G.turn = (G.turn ?? 0) + 1;
      ui.mid.innerHTML = `<div class="pz-dock"><div class="pz-boss">${tok(boss, "evil")}<b>👮 ${esc(P(boss).name)}</b></div><div class="pz-crates">${crew.map((id, i) => `<div class="pz-crate" data-id="${esc(id)}" style="--c:${COLORS[P(id).col]};--i:${i}">${tok(id)}<div class="box3"><i></i>${crate()}</div><span>${esc(P(id).name)}</span></div>`).join("")}</div></div>`;
      say(t("p_officer", { a: nm(boss) })); const a = await ask("cargo", crew, { boss }, wait), cargo = Object.fromEntries(crew.map((id) => [id, a[id] ?? "fruit"])); say(t(k > 1 ? "p_swear" : "p_swear1", { a: nm(boss), n: k })); sfx("horn");
      const o = await ask("open", [boss], { boss, crew, k }, wait), open = (o[boss] ?? shuffle(crew).slice(0, k).join()).split(","), r = R.inspect(cargo, boss, open), box = (id) => $$(".pz-crate", ui.mid).find((c) => c.dataset.id === id); let owed = {};
      const show = (x) => { const b = box(x.id); $("i", b).textContent = x.hot ? "🪙" : "🍌"; b.classList.add("open", x.open ? (x.hot ? "bad" : "good") : x.hot ? "slip" : "fine"); };
      for (const x of r.out.filter((x) => x.open)) { box(x.id).classList.add("look"); sfx("drum"); say("…"); await wait(1700); show(x); say(t(x.hot ? "p_caught" : "p_wrong", { a: nm(x.id), b: nm(boss) })); pay(x.hot ? { [x.id]: -30, [boss]: 60 } : { [x.id]: 50, [boss]: -20 }, box(x.id)); await wait(2500); }
      say(t("p_through")); await wait(900); for (const x of r.out.filter((x) => !x.open)) { show(x); owed[x.id] = r.deltas[x.id]; if (x.hot) sfx("coin"); await wait(350); } pay(owed, $(".pz-crates", ui.mid)); await wait(3400);
    },
    async dig(wait) {
      const chests = R.bury(), holes = [], { w, h } = R.BEACH; ui.mid.innerHTML = `<div class="pz-beach">${Array.from({ length: w * h }, (_, i) => `<div class="pz-sand"><small>${i + 1}</small></div>`).join("")}</div>`; const sand = $$(".pz-sand", ui.mid);
      for (let d = 1; d <= R.DIGS && chests.some((c) => !c.gone); d++) {
        say(t("p_digcap", { a: d })); const a = await ask("dig", ids(), { holes: holes.map(({ at, near, v }) => ({ at, near, v })), w }, wait), r = R.dig(Object.fromEntries(Object.entries(a).map(([id, s]) => [id, +s])), chests); if (!r.holes.length) { say(t("p_none")); await wait(1800); continue; }
        for (const x of r.holes) { const s = sand[x.at]; s.insertAdjacentHTML("beforeend", `<div class="who">${x.who.map((id) => tok(id)).join("")}</div>`); sfx("tick"); await wait(260); } await wait(700);
        for (const x of r.holes) { const s = sand[x.at]; holes.push(x); s.classList.add("dug"); if (x.v) { s.classList.add("gold"); s.insertAdjacentHTML("afterbegin", chest()); s.firstChild.classList.add("up"); const n = Math.floor(x.v / x.who.length / 5) * 5; say(t(x.who.length > 1 ? "p_founds" : "p_found", { a: names(x.who), n })); pay(Object.fromEntries(x.who.map((id) => [id, n])), s); chests.find((c) => c.at === x.at).gone = true; await wait(2500); } else { s.insertAdjacentHTML("afterbegin", `<b class="n${Math.min(5, x.near)}">${x.near}</b>`); sfx("nope"); await wait(420); } }
        if (!r.found.length) say(t("p_nofind")); await wait(1900); $$(".pz-sand .who", ui.mid).forEach((e) => e.remove());
      }
      if (chests.some((c) => !c.gone)) { chests.filter((c) => !c.gone).forEach((c) => { sand[c.at].classList.add("gold", "late"); sand[c.at].insertAdjacentHTML("afterbegin", chest()); }); say(t("p_buried")); sfx("split"); await wait(2600); }
    },
  };

  /* the voyage. If the big screen reloads, the stop starts again from the gold everybody had when it began. */
  const map = () => `<div class="pz-map">${G.plan.map((s, i) => `<i class="${i + 1 < G.round ? "past" : i + 1 === G.round ? "here" : ""} ${i === G.plan.length - 1 ? "x" : ""}">${i + 1 > G.round && i < G.plan.length - 1 ? "?" : i === G.plan.length - 1 ? "🏆" : STOP_ICON[s.kind]}</i>`).join("<u></u>")}</div>`;
  const voyage = () => K.play(async (wait) => {
    frame(); snd.playMusic("pirates");
    for (;;) {
      if (G.at === "next") { if (G.round >= G.rounds) return podium(); G.round++; G.base = G.players.map(({ id, gold, raids, guards }) => ({ id, gold, raids, guards })); G.at = "stop"; }
      for (const b of G.base) { const p = P(b.id); if (p) Object.assign(p, b, { was: b.gold }); }
      const s = stop(), k = title(s), last = G.round === G.rounds, quips = t("p_q").split("|"); app.className = `stage pz k-${s.kind} w-${k}`; ui.isl.textContent = last ? t("p_final") : t("p_stop", { a: G.round, b: G.rounds }); ui.mid.innerHTML = ""; say(""); fleet();
      Object.assign(G, { phase: "intro", who: [], ans: {}, step: G.step + 1 }); K.changed(); sfx(last ? "win" : "horn");
      K.show(`${map()}<div class="banner pz-ban">${parrot()}<h2>${t("pn_" + k)}</h2><p>${t("pd_" + k)}</p>${G.round > 1 && !last ? `<small>“${quips[(G.game + G.round) % quips.length]}”</small>` : ""}</div>`, "intro pz-intro"); await wait(6000); K.show("");
      await PLAY[s.kind](wait); say(""); G.at = "next"; G.phase = "standings"; G.step++; K.changed(); ui.mid.innerHTML = "";
      if (!last) { standings(); await wait(4800); K.show(""); }
    }
  });
  const ranked = () => [...G.players].sort((a, b) => b.gold - a.gold), place = (p) => 1 + G.players.filter((q) => q.gold > p.gold).length;
  function standings() {
    const max = Math.max(1, top()); K.show(`${map()}<div class="board">${ranked().map((p, i) => { const d = p.gold - p.was; return `<div class="row" style="--c:${COLORS[p.col]};--i:${i}"><em>${place(p)}</em><span>${esc(p.av)} ${esc(p.name)}</span><i><u style="width:${(p.gold / max) * 100}%"></u></i><b>${p.gold}</b><small class="${d < 0 ? "minus" : ""}">${d ? (d < 0 ? "−" : "+") + Math.abs(d) : ""}</small></div>`; }).join("")}</div>`, "stand pz-intro");
  }
  function podium() {
    const r = ranked(), win = r.filter((p) => p.gold === r[0].gold); G.phase = "podium"; G.who = []; K.crown(win.map((p) => p.id)); K.changed(); snd.playMusic(false); sfx("win"); ui.isl.textContent = ""; say(""); fleet();
    K.show(`<h2>${t(win.length > 1 ? "tie" : "winner", { a: names(win.map((p) => p.id)) })}</h2><div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}">${boat(COLORS[p.col], p.av, i === 1 ? "evil" : "")}<div><em>${place(p)}</em><b>${esc(p.name)}</b><span>${p.gold}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${place(p)}. ${esc(p.av)} ${esc(p.name)} ${p.gold}`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("again")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    for (let i = 0; i < 46; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s"></i>`);
    $("[data-again]", app).onclick = () => K.start(); $("[data-lob]", app).onclick = K.toLobby;
  }
  frame(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else voyage();
}
