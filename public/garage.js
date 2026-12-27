// Garage Wars on the big screen: a door, a quick look, an auction and the truth. Rules in garage-rules.js.
import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { inLang } from "./rules.js"; import { actor } from "./cast.js";
import * as R from "./garage-rules.js"; import { thing, OWNERS, LABELS, CATS, ICON } from "./garage-stuff.js"; import { seller, carton, door } from "./garage-art.js"; import { SHOUTS } from "./garage-text.js";
const { sfx } = snd; export const cash = (n) => (n < 0 ? "−" : "") + "$" + Math.abs(n).toLocaleString("en-US");

export function runGarage(app, room) {
  if (room.game && room.game.ver !== 1) room = { ...room, game: null };
  const K = createKit(app, room, {
    app: "garage", min: 2, noBots: true, how: ["g_how1", "g_how2", "g_how3", "g_how4"], option: { key: "len", label: "g_len", values: R.LENGTHS }, fast: () => ["bid", "seal", "guess"].includes(G.phase),
    fresh: { ver: 1, len: 8, at: "new", step: 0, who: [], ans: {}, out: {}, got: {}, price: 0, lead: null, inc: 25 }, player: { pts: 0 }, frame, state, act, begin,
  });
  const { G, P, nm, names } = K, ui = {}, L = (s) => inLang(s, getLang()), here = () => G.players.map((p) => p.id), X = () => G.g, money = () => Object.fromEntries(G.players.map((p) => [p.id, p.pts]));
  let end = 0, secs = 1;
  function state() {
    const on = !["lobby", "podium"].includes(G.phase), know = on && G.g && G.tips && ["look", "bid", "seal"].includes(G.phase);
    return { step: G.step, secs, left: Math.max(0, end - Date.now()), who: G.who, done: Object.keys(G.ans), out: G.out, price: G.price, lead: G.lead, inc: G.inc, buyer: G.buy?.id ?? null, got: G.got, players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, place: 1 + G.players.filter((q) => q.pts > p.pts).length })),
      ...(on ? { hands: Object.fromEntries(here().map((id) => [id, { tips: know ? (G.tips[id] ?? []).map((i) => { const x = G.g.it[i]; return x.box === null ? { id: x.id, k: x.k, v: x.v } : { box: x.box, good: x.v > 40 }; }) : [] }])) } : {}) };
  }
  function begin() { G.players.forEach((p) => (p.pts = R.START)); Object.assign(G, { round: 0, at: "new", plan: R.plan(G.len), g: null, tips: null, got: {}, buy: null, best: null, worst: null, price: 0, lead: null, out: {} }); show(); }

  /* drawing */
  function frame() {
    app.className = "stage gar"; app.innerHTML = `<div class="ga-sky"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><div class="ga-house"><div class="ga-sign"></div><div class="ga-room"><div class="ga-stuff"></div><div class="ga-dark"></div><div class="ga-door">${door}<div class="ga-price" hidden></div></div></div></div><div class="ga-host"><div class="ga-face">${seller()}</div><div class="ga-say" hidden></div></div><div class="ga-bar"></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const [k, q] of Object.entries({ isl: ".isl", caption: ".caption", clock: ".clock", sign: ".ga-sign", room: ".ga-room", stuff: ".ga-stuff", door: ".ga-door", price: ".ga-price", face: ".ga-face", says: ".ga-say", bar: ".ga-bar", fx: ".fx" })) ui[k] = $(q, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, label = () => { ui.isl.innerHTML = !G.round || ["lobby", "podium"].includes(G.phase) ? "" : t("g_n", { a: Math.min(G.round, G.len), b: G.len }); };
  const shout = (h, cls = "", mood = "") => { ui.says.hidden = !h; ui.says.className = "ga-say " + cls; ui.says.innerHTML = h; ui.face.innerHTML = seller(mood); }, hype = () => L(SHOUTS[Math.floor(Math.random() * SHOUTS.length)]);
  function crowd() { ui.bar.classList.toggle("many", G.players.length > 6); ui.bar.innerHTML = ["lobby", "podium"].includes(G.phase) ? "" : G.players.map((p) => `<div class="ga-p ${G.lead === p.id || G.buy?.id === p.id ? "lead" : ""} ${G.phase === "bid" && G.out[p.id] ? "out" : ""}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]}">${actor(p.av, { mask: false })}<div><b>${esc(p.name)}</b><em>${cash(p.pts)}</em></div>${G.ans[p.id] && ["seal", "guess"].includes(G.phase) ? "<i>✔</i>" : ""}</div>`).join(""); }
  function stuff() {
    const g = X(); if (!g) return; const o = OWNERS[g.o]; ui.sign.innerHTML = `${o[1]} ${L(o[2])}`; ui.room.className = "ga-room tw-" + g.tw + ` ga-x${g.it.length}`;
    ui.stuff.innerHTML = g.it.map((x, i) => `<div class="ga-it" data-i="${i}">${x.box === null ? `<span>${thing(x.id).e}</span><b>${L(thing(x.id).n)}</b><small>${t("g_upto", { n: cash(R.best(x.id, g)) })}</small>` : carton(L(LABELS[x.box]), i)}</div>`).join("");
  }
  const open = (yes) => { ui.door.classList.toggle("up", yes); sfx(yes ? "turn" : "crash"); }, card = (html, cls = "") => K.show(`<div class="banner ga-note ${cls}">${html}</div>`, "intro");
  function price(h = "") { ui.price.hidden = !h; ui.price.innerHTML = h; }
  const confetti = (n = 40) => { for (let i = 0; i < n; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2}s;background:${COLORS[i % 8]}"></i>`); };

  /* phones */
  function act(id, a) {
    if (!P(id) || a.n !== G.step || !G.who.includes(id)) return; const s = String(a.say ?? "");
    if (G.phase === "bid") {
      if (a.kind === "bid" && G.lead !== id && R.okBid(a.k, G.price, G.inc, P(id).pts)) { G.price = a.k; G.lead = id; delete G.out[id]; secs = G.inc > 25 ? 5 : 7; end = Date.now() + secs * 1000; sfx("coin"); offer(); crowd(); K.changed(); }
      else if (a.kind === "out" && G.lead !== id && !!G.out[id] !== (s === "1")) { if (s === "1") G.out[id] = true; else delete G.out[id]; sfx("tap"); crowd(); K.changed(); } return;
    }
    if (a.kind !== "do" || G.ans[id]) return; if (G.phase === "seal" ? !(a.k === 0 || R.okBid(a.k, 0, 0, P(id).pts)) : G.phase !== "guess" || !["w", "l"].includes(s)) return;
    G.ans[id] = { say: s, k: a.k }; sfx("lock"); crowd(); K.changed();
  }
  const offer = () => { price(`<small>${nm(G.lead)}</small><b>${cash(G.price)}</b>`); ui.price.classList.remove("pop"); void ui.price.offsetWidth; ui.price.classList.add("pop"); say(t("g_offer", { a: nm(G.lead), n: cash(G.price) })); shout(hype(), "", "shock"); };
  const phase = (name, who, s) => { Object.assign(G, { phase: name, who, ans: {}, step: G.step + 1 }); secs = s; end = Date.now() + s * 1000; K.changed(); crowd(); }, calm = () => { Object.assign(G, { phase: "show", who: [], ans: {}, step: G.step + 1 }); ui.clock.hidden = true; K.changed(); crowd(); };
  let was = -1; const tick = (hot = 5) => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); ui.clock.hidden = false; if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= hot); if (s && s <= hot) sfx("tick"); } return s; };
  async function ask(name, who, s, wait) { phase(name, who, s); for (;;) { tick(); if (who.every((id) => !P(id) || G.ans[id]) || Date.now() > end + 1300) break; await wait(120); } const out = { ...G.ans }; calm(); return out; }
  async function auction(wait) {
    Object.assign(G, { price: 0, lead: null, out: {}, inc: 25 }); say(t("g_who")); shout(t("g_from", { n: cash(R.OPEN) })); price(`<small>${t("g_who")}</small><b>${cash(R.OPEN)}</b>`); phase("bid", here(), 15); const from = Date.now(); let call = "";
    for (;;) {
      const s = tick(4), inc = R.step((Date.now() - from) / 1000), alone = here().every((id) => id === G.lead || G.out[id] || P(id).pts < (G.price ? G.price + G.inc : R.OPEN)); if (inc !== G.inc) { G.inc = inc; K.changed(); } if (alone && end - Date.now() > 2500) end = Date.now() + 2500;
      const c = !G.lead ? "" : end - Date.now() < 1700 ? "g_twice" : end - Date.now() < 3700 ? "g_once" : ""; if (c !== call) { call = c; if (c) { shout(t(c), "hot"); sfx("tap"); } } if (Date.now() > end + (G.lead ? 500 : 900)) break; await wait(100);
    }
    const r = G.lead ? { id: G.lead, pay: G.price } : null; calm(); return r;
  }

  /* the show. Saved at every step, so a reload only repeats the current part. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("garage"); G.phase = "show"; crowd(); label(); if (G.g) stuff();
    for (;;) {
      if (G.at === "new") {
        if (G.round >= G.len) { await prizes(wait); return podium(); } const seen = saved.get("gpGarage") ?? []; Object.assign(G, { phase: "show", round: G.round + 1, g: R.fill(G.plan[G.round], seen), buy: null, lead: null, price: 0, out: {}, at: "look" }); const ids = R.names(G.g); saved.set("gpGarage", [...seen.filter((x) => !ids.includes(x)), ...ids].slice(-160)); G.tips = R.tips(here(), G.g); K.changed();
      }
      const g = X(), o = OWNERS[g.o];
      if (G.at === "look") {
        ui.door.classList.remove("up"); price(); stuff(); label(); crowd(); say(""); shout(""); sfx("horn"); const plain = g.tw === "plain"; card(`<small>${t("g_n", { a: G.round, b: G.len })}</small><i>${o[1]}</i><h2>${L(o[2])}</h2><p>${L(o[3])}</p>${plain ? "" : `<div class="ga-tw"><b>${t("g_" + g.tw)}</b> ${t(`g_${g.tw}_d`)}</div>`}`, "tw-" + g.tw); await wait(plain ? 4300 : 6200); K.show("");
        say(t("g_look")); shout(hype()); open(true); await wait(900); phase("look", [], R.LOOK[g.tw] ?? 25); while (Date.now() < end) { tick(); await wait(150); } calm(); say(t("g_shut")); open(false); await wait(1300); G.at = "sell"; K.changed();
      }
      if (G.at === "sell") {
        ui.door.classList.remove("up"); if (g.tw === "sealed") {
          say(t("g_write")); shout(t("g_sealed")); price("<b>?</b>"); const a = await ask("seal", here(), 30, wait), bids = Object.fromEntries(here().map((id) => [id, a[id]?.k ?? 0])); G.buy = R.sealed(bids); say(t("g_seals")); sfx("drum"); await wait(2500);
          card(`<h2>${t("g_seals")}</h2><div class="ga-seals">${here().sort((x, y) => bids[x] - bids[y]).map((id, i) => `<div style="--c:${COLORS[P(id).col]};--d:${i * 0.45}s"><b>${esc(P(id).name)}</b><em>${bids[id] ? cash(bids[id]) : "—"}</em></div>`).join("")}</div>`); await wait(2600 + here().length * 450); K.show("");
        } else G.buy = await auction(wait);
        if (G.buy && !P(G.buy.id)) G.buy = null;
        if (G.buy) { P(G.buy.id).pts -= G.buy.pay; G.at = "bet"; sfx("gavel"); price(`<small>${nm(G.buy.id)}</small><b>${cash(G.buy.pay)}</b>`); say(t("g_sold", { a: nm(G.buy.id), n: cash(G.buy.pay) })); shout(t("g_sold", { a: nm(G.buy.id), n: cash(G.buy.pay) }), "good"); } else { G.at = "open"; G.bets = {}; sfx("nope"); say(t("g_none")); shout(t("g_none"), "hot", "shock"); } K.changed(); crowd(); await wait(2600);
      }
      if (G.at === "bet") { const b = G.buy.id, rest = here().filter((id) => id !== b); say(t("g_bet", { a: P(b) ? nm(b) : "?" })); G.bets = Object.fromEntries(Object.entries(await ask("guess", rest, 12, wait)).map(([k, v]) => [k, v.say])); G.at = "open"; K.changed(); }
      if (G.at === "open") {
        price(); g.tw = g.tw === "dark" ? "lit" : g.tw; stuff(); say(t(G.buy ? "g_opens" : "g_missed")); shout(""); open(true); await wait(1300); let sum = 0; const tally = () => shout(`${G.buy ? `<small>${t("g_paid")} ${cash(G.buy.pay)}</small>` : ""}${t("g_worth")} <b>${cash(sum)}</b>`, !G.buy ? "" : sum >= G.buy.pay ? "good" : "hot"); tally(); const fast = G.buy ? 1 : 0.6;
        for (const [i, x] of g.it.entries()) {
          const th = thing(x.id), e = $(`[data-i="${i}"]`, ui.stuff), big = Math.abs(x.v) >= 400 || x.v < 0; if (x.box !== null) { e.classList.add("shake"); sfx("drum"); await wait(1300 * fast); e.classList.remove("shake"); e.innerHTML = `<span>${th.e}</span><b>${L(th.n)}</b><small></small>`; }
          sum += x.v; sfx(x.v < 0 ? "curse" : x.v >= 400 ? "win" : x.v >= 100 ? "coin" : "nope"); $("small", e).textContent = cash(x.v); e.classList.add("sold", x.v < 0 ? "awful" : x.v >= 100 ? "great" : "meh"); K.show(`<div class="ga-pop ${x.v < 0 ? "awful" : x.v >= 100 ? "great" : "meh"}"><span>${th.e}</span><div><b>${L(th.n)}</b><p>${L(th.o[x.k].t)}</p></div><em>${cash(x.v)}</em></div>`, "ga-over"); tally(); await wait((big ? 3300 : 2500) * fast); K.show("");
        } G.sum = sum; G.at = "paid"; K.changed();
      }
      if (G.at === "paid") {
        const v = R.worth(g), b = G.buy && P(G.buy.id), d = G.buy ? v - G.buy.pay : 0, right = G.buy ? here().filter((id) => id !== G.buy.id && G.bets[id] && d && G.bets[id] === (d > 0 ? "w" : "l")) : [];
        if (b) { b.pts = Math.max(0, b.pts + v); const c = (G.got[b.id] ??= {}); for (const x of g.it) { const k = thing(x.id).cat; if (k !== "box") c[k] = (c[k] ?? 0) + 1; } if (d > (G.best?.d ?? 0)) G.best = { id: b.id, d }; if (-d > (G.worst?.d ?? 0)) G.worst = { id: b.id, d: -d }; } right.forEach((id) => (P(id).pts += R.GUESS));
        const pay = R.payday(here(), money()); here().forEach((id) => (P(id).pts += pay[id])); G.at = "new"; G.tips = null; const last = G.round >= G.len; K.changed(); crowd(); say(""); sfx(!b ? "split" : d > 0 ? "win" : "crash"); if (d > 0) confetti();
        card(`${b ? `<div class="ga-who" style="--c:${COLORS[b.col]}">${actor(b.av, { mask: false, mood: d > 0 ? "talk" : "sad" })}</div>` : "<i>🚪</i>"}<h2>${b ? t(d > 0 ? "g_gain" : d < 0 ? "g_loss" : "g_even", { a: nm(b.id), n: cash(Math.abs(d)) }) : t(v > 300 ? "g_left" : "g_safe", { n: cash(v) })}</h2>${right.length ? `<p>🔮 ${t("g_right", { n: cash(R.GUESS), a: names(right) })}</p>` : ""}`, !b ? "" : d > 0 ? "good" : "bad"); await wait(4400);
        const top = Math.max(1, ...G.players.map((p) => p.pts)); K.show(`<div class="board"><h2>${t("g_board")}</h2>${[...G.players].sort((x, y) => y.pts - x.pts).map((p, i) => `<div class="ga-row" style="--c:${COLORS[p.col]};--i:${i}"><span>${esc(p.av)}</span><b>${esc(p.name)}</b><i><u style="width:${(p.pts / top) * 100}%"></u></i><em>${cash(p.pts)}</em></div>`).join("")}<p class="ga-pay">💵 ${t("g_pay", { n: cash(R.PAY), m: cash(R.PAY + R.LATE) })}</p></div>`, "stand"); await wait(last ? 4000 : 5200); K.show(""); ui.fx.innerHTML = "";
      }
    }
  });
  async function prizes(wait) {
    if (G.paidOut !== G.game) { G.wonA = R.awards(here(), G.got); for (const a of G.wonA) a.ids.forEach((id) => (P(id).pts += R.AWARD)); G.paidOut = G.game; K.changed(); }
    say(""); shout(""); crowd(); K.show(`<div class="board ga-prizes"><h2>🏅 ${t("g_prizes")}</h2><p>${t("g_prize", { n: cash(R.AWARD) })}</p>${G.wonA.map((a, i) => `<div style="--d:${i * 0.8 + 0.5}s"><i>${ICON[a.c]}</i><b>${t("g_" + a.c)}</b><span>${a.ids.filter(P).length ? `${names(a.ids.filter(P))} (${a.n})` : t("g_nob")}</span></div>`).join("")}</div>`, "stand"); sfx("horn"); await wait(9500); K.show("");
  }
  function podium() {
    const r = [...G.players].sort((a, b) => b.pts - a.pts), win = r.filter((p) => p.pts === r[0].pts).map((p) => p.id), pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length; G.phase = "podium"; G.who = []; G.step++; G.g = null; G.tips = null; K.crown(win); K.changed(); snd.playMusic(false); sfx("win"); say(""); label(); shout(""); crowd();
    const deal = (k, x) => (x && P(x.id) ? t(k, { a: nm(x.id), n: cash(x.d) }) : ""); K.show(`<h2>💰 ${t(win.length > 1 ? "g_champs" : "g_champ", { a: names(win) })}</h2><div class="pod">${[r[1], r[0], r[2]].map((p, i) => (p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}">${actor(p.av, { mask: false, mood: i === 1 ? "talk" : "" })}<div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>${cash(p.pts)}</span></div></div>` : "")).join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${cash(p.pts)})`).join(" &nbsp; ")}</p>` : ""}<p class="rest">${[deal("g_best", G.best), deal("g_worst", G.worst)].filter(Boolean).join(" &nbsp;·&nbsp; ")}</p><div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium"); confetti(); $("[data-again]", app).onclick = () => K.start(); $("[data-lob]", app).onclick = K.toLobby;
  }
  frame(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
