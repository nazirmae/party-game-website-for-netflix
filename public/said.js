// 100 Latinos Said on the big screen: two teams, a board of hidden answers and three chanclas. Rules in said-rules.js.
import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle, inLang } from "./rules.js"; import { actor } from "./cast.js";
import * as R from "./said-rules.js"; import { host, chancla, luck, papel } from "./said-art.js"; import { QUIPS } from "./said-text.js";
const { sfx } = snd, SECS = { face: 25, choose: 15, say: 35, steal: 45, appeal: 7, final: 80 };

export function runSaid(app, room) {
  if (room.game && room.game.ver !== 1) room = { ...room, game: null };
  const K = createKit(app, room, {
    app: "said", min: 2, max: 10, noBots: true, how: ["y_how1", "y_how2", "y_how3", "y_how4"], option: { key: "goal", label: "y_goal", values: R.GOALS }, fast: () => !["lobby", "podium"].includes(G.phase),
    fresh: { ver: 1, goal: 300, at: "teams", step: 0, who: [], ans: {}, ideas: {}, teams: {}, score: [0, 0], open: [], strikes: 0, duels: 0, ptr: [0, 0], order: [[], []], fin: {} }, player: { pts: 0 }, frame, state, act, begin,
  });
  const { G, P, nm, names } = K, ui = {}, L = (s) => inLang(s, getLang()), Q = () => R.byId(G.q), here = () => G.players.map((p) => p.id), team = (n) => `<b style="--c:var(--t${n})">${t("y_t" + n)}</b>`, mates = (n) => here().filter((id) => G.teams[id] === n);
  let end = 0, secs = 1;
  function state() {
    const on = !["lobby", "podium"].includes(G.phase), boss = ["say", "steal"].includes(G.phase) ? G.who[0] : null;
    return { step: G.step, secs, left: Math.max(0, end - Date.now()), who: G.who, done: Object.keys(G.ans), at: G.at, q: G.q ?? null, open: G.open, strikes: G.strikes, lead: G.lead ?? null, teams: G.teams, score: G.score, wrong: G.wrong ?? null, goalF: G.pair?.length > 1 ? R.JACKPOT : R.SOLO_JACKPOT, qs: G.phase === "final" ? G.qs : null, pair: G.pair ?? [], got: Object.fromEntries(Object.entries(G.fin).map(([id, l]) => [id, l.length])), won: G.champ ?? null, max: 10,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts })), ...(on ? { hands: Object.fromEntries(here().map((id) => [id, { ideas: id === boss ? mates(G.teams[id]).filter((x) => x !== id && G.ideas[x]).map((x) => ({ id: x, say: G.ideas[x] })) : [] }])) } : {}) };
  }
  function begin() {
    G.players.forEach((p) => (p.pts = 0)); const teams = R.split(here());
    Object.assign(G, { round: 0, at: "teams", score: [0, 0], teams, order: [0, 1].map((n) => shuffle(here().filter((id) => teams[id] === n))), ptr: [0, 0], duels: 0, card: null, q: null, open: [], strikes: 0, lead: null, champ: null, pair: [], qs: null, fin: {}, bets: {}, result: null, ideas: {}, wrong: null }); show();
  }
  function fresh(n) { const old = saved.get("gpSaid") ?? [], ids = R.pick(n, old); saved.set("gpSaid", [...old.filter((x) => !ids.includes(x)), ...ids].slice(-200)); return ids; }

  /* drawing */
  function frame() {
    app.className = "stage sv"; app.innerHTML = `<div class="sv-rays"></div>${papel(14)}<div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><section class="sv-team t0"></section><main class="sv-main"></main><section class="sv-team t1"></section><div class="sv-host"><div class="sv-face">${host()}</div><div class="sv-say" hidden></div></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const [k, q] of Object.entries({ isl: ".isl", caption: ".caption", clock: ".clock", main: ".sv-main", t0: ".sv-team.t0", t1: ".sv-team.t1", face: ".sv-face", says: ".sv-say", fx: ".fx" })) ui[k] = $(q, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, main = (html, cls = "") => { ui.main.className = "sv-main " + cls; ui.main.innerHTML = html; }, label = () => { ui.isl.innerHTML = !G.round || G.phase === "podium" || G.phase === "lobby" || G.at === "final" ? "" : `${t("y_round", { n: G.round })}<br><small>${t("y_x" + R.mult(G.round))}</small>`; };
  const bubble = (h, cls = "", mood = "") => { ui.says.hidden = !h; ui.says.className = "sv-say " + cls; ui.says.innerHTML = h; ui.face.innerHTML = host(mood); };
  const quip = (k) => L(QUIPS[k][Math.floor(Math.random() * QUIPS[k].length)]);
  function sides() {
    const on = !["lobby", "podium"].includes(G.phase) && Object.keys(G.teams).length;
    for (const n of [0, 1]) {
      const max = R.strikesFor(n, G.card), lead = G.lead === n; ui["t" + n].hidden = !on; ui["t" + n].classList.toggle("lead", lead);
      ui["t" + n].innerHTML = on ? `<h2>${t("y_t" + n)}</h2><div class="sv-score">${G.score[n]}</div><div class="sv-crew n${mates(n).length}">${G.order[n].filter(P).map((id) => { const p = P(id); return `<div class="sv-p ${G.who.includes(id) && G.phase !== "appeal" ? "on" : ""}" style="--c:${COLORS[p.col]}">${actor(p.av, { mask: false })}<b>${esc(p.name)}</b></div>`; }).join("")}</div>${lead ? `<div class="sv-strikes">${Array.from({ length: max }, (_, i) => `<span class="${i < G.strikes ? "hit" : ""}">${chancla}</span>`).join("")}</div>` : G.card?.team === n && G.at !== "final" ? `<p class="sv-has">${t(G.card.k === "sun" ? "y_sun_n" : "y_" + G.card.k)}</p>` : ""}` : "";
    }
  }
  const tile = (i) => { const a = Q().a[i]; return a ? `<div class="sv-tile ${G.open.includes(i) ? "open" : ""}" data-i="${i}"><div><span class="sv-front">${i + 1}</span><span class="sv-back"><b>${L(a.t)}</b><em>${a.p}</em></span></div></div>` : `<div class="sv-tile none"></div>`; };
  function board() { const n = Q().a.length, rows = Math.ceil(n / 2); main(`<div class="sv-q">${L(Q().q)}</div><div class="sv-board r${rows}" style="--r:${rows}">${Q().a.map((_, i) => tile(i)).join("")}</div><div class="sv-bank"><small>${t("y_bank")}</small><b>${R.worth(Q(), G.open, G.round)}</b></div>`); }
  function flip(i, quiet) { const e = $(`[data-i="${i}"]`, ui.main); if (!e) return; $(".sv-back b", e).innerHTML = L(Q().a[i].t); e.classList.add("open", quiet ? "late" : "new"); if (!quiet) $(".sv-bank b", ui.main).textContent = R.worth(Q(), G.open, G.round); }
  const slap = (n) => { ui.fx.innerHTML = `<div class="sv-slap">${Array.from({ length: n }, (_, i) => `<span style="--i:${i}">${chancla}</span>`).join("")}</div>`; setTimeout(() => $(".sv-slap", ui.fx)?.remove(), 1900); };
  const card = (html, cls = "") => K.show(`<div class="banner sv-note ${cls}">${html}</div>`, "intro");
  const confetti = () => { for (let i = 0; i < 44; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2}s;background:${COLORS[i % 8]}"></i>`); };

  /* phones */
  function act(id, a) {
    if (!P(id) || a.n !== G.step) return; const s = String(a.say ?? "").trim().slice(0, 40);
    if (a.kind === "idea") { if (["say", "steal"].includes(G.phase) && !G.who.includes(id) && s && G.ideas[id] !== s) { G.ideas[id] = s; sfx("tap"); K.changed(); } return; }
    if (a.kind === "one" && G.phase === "final" && G.pair.includes(id)) { const l = (G.fin[id] ??= []); if (a.k === l.length && l.length < R.QUICK) { l.push(s); sfx("lock"); sheet(); K.changed(); } return; }
    if (a.kind === "bet" && G.phase === "final" && !G.pair.includes(id) && G.bets[id] === undefined) { G.bets[id] = s === "y"; sfx("tap"); sheet(); K.changed(); return; }
    if (a.kind !== "do" || !G.who.includes(id) || G.ans[id] || !s) return;
    if (G.phase === "choose" && !["play", "pass"].includes(s)) return; if (!["face", "choose", "say", "steal", "appeal"].includes(G.phase)) return;
    G.ans[id] = { say: s, ms: a.k > 0 ? a.k : 1e6 }; sfx("lock"); if (G.phase === "appeal") tally(); K.changed();
  }
  const tally = () => { const e = $(".sv-tally", app); if (e) e.innerHTML = Object.keys(G.ans).filter(P).map((id) => `<i style="--c:${COLORS[P(id).col]}">${esc(P(id).av)}</i>`).join(""); };
  async function ask(phase, who, wait, done = () => who.every((id) => !P(id) || G.ans[id])) {
    Object.assign(G, { phase, who, ans: {}, step: G.step + 1 }); secs = SECS[phase]; end = Date.now() + secs * 1000; K.changed(); sides(); ui.clock.hidden = false; let was = -1;
    for (;;) { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s && s <= 5) sfx("tick"); } if (done() || Date.now() > end + 1300) break; await wait(120); }
    ui.clock.hidden = true; const out = { ...G.ans }; calm(); return out;
  }
  const calm = () => { Object.assign(G, { phase: "show", who: [], ans: {}, step: G.step + 1 }); K.changed(); sides(); };

  // Somebody said something: is it on the board? "hit", "dup", "miss" or "late".
  async function verdict(id, text, wait, last = false) {
    if (!text) { sfx("nope"); bubble(t("y_late"), "bad", "shock"); await wait(1500); return "late"; }
    say(""); bubble(`<small>${nm(id)}</small>“${esc(text)}”`); sfx("drum"); await wait(last ? 2700 : 1900); const i = R.find(Q(), text, G.open);
    if (i < 0) return "miss"; if (G.open.includes(i)) { sfx("nope"); bubble(t("y_dup"), "bad", "shock"); await wait(2000); return "dup"; }
    G.open.push(i); G.hit = i; P(id) && (P(id).pts += Q().a[i].p * R.mult(G.round)); flip(i); sfx(i ? "coin" : "win"); bubble(i ? `${t("y_hit", { n: i + 1 })}<small>${quip("good")}</small>` : t("y_top"), "good"); K.changed(); await wait(i ? 2100 : 2600); return "hit";
  }
  // Wrong, but the people may disagree: then the same person tries other words.
  async function appeal(id, text, wait) {
    G.wrong = { id, say: text }; say(t("y_appeal3")); bubble(`“${esc(text)}”<small>${t("y_miss")}</small><div class="sv-tally"></div>`, "bad", "shock");
    const yes = await ask("appeal", here(), wait, () => R.granted(Object.keys(G.ans), live(), G.teams[id]) || here().every((x) => G.ans[x])); G.wrong = null; return R.granted(Object.keys(yes), live(), G.teams[id]);
  }
  const live = () => Object.fromEntries(here().map((id) => [id, G.teams[id]]));
  // One turn: a repeated answer may be said again once, and so may an unfair one.
  async function turn(phase, id, wait, prompt) {
    let dup = 0, plea = 0;
    for (;;) {
      say(prompt); bubble(phase === "steal" ? t("y_stealq") : t("y_think"), "hm"); const a = (await ask(phase, [id], wait))[id]?.say ?? ""; const r = await verdict(id, a, wait, phase === "steal");
      if (r === "hit") return r; if (r === "dup" && !dup++) continue; if (r !== "miss") return r; sfx("nope"); if (!plea++ && await appeal(id, a, wait)) { sfx("coin"); bubble(t("y_granted"), "good"); await wait(2200); continue; } return r;
    }
  }
  const next = (n) => { const o = G.order[n].filter(P); if (!o.length) return null; const id = o[G.ptr[n] % o.length]; G.ptr[n]++; return id; };
  function bank(n, pts) { G.score[n] += pts; G.gain = pts; }

  /* the show. Saved at every step, so a reload only repeats the current turn. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("said"); label(); sides(); if (G.q !== null && G.at !== "final" && G.at !== "teams") board();
    for (;;) {
      if (G.at === "teams") {
        G.phase = "show"; K.changed(); sides(); ui.t0.hidden = ui.t1.hidden = true; sfx("horn"); K.show(`<div class="sv-draft"><h1>${t("y_vs")}</h1><div>${[0, 1].map((n) => `<section class="t${n}"><h2>${t("y_t" + n)}</h2><div>${G.order[n].filter(P).map((id, i) => `<div class="sv-p" style="--c:${COLORS[P(id).col]};--d:${(i * 2 + n) * 0.45 + 0.8}s">${actor(P(id).av, { mask: false, mood: "talk" })}<b>${esc(P(id).name)}</b></div>`).join("")}</div></section>`).join("")}</div><p>${t("y_first", { n: G.goal })}<br><small>${t("y_made")}</small></p></div>`, "intro sv-in");
        sfx("drum"); await wait(4200 + G.players.length * 450); K.show(""); G.at = "new"; K.changed(); sides();
      }
      if (G.at === "new") {
        const lead = G.score[0] === G.score[1] ? null : +(G.score[1] > G.score[0]); if (lead !== null && (G.score[lead] >= G.goal || G.round >= R.LAST_ROUND)) { G.champ = lead; G.lead = null; G.at = "final"; G.q = null; K.changed(); continue; }
        Object.assign(G, { round: G.round + 1, phase: "show", q: fresh(1)[0], open: [], strikes: 0, lead: null, ideas: {}, card: G.round && lead !== null ? { k: shuffle(R.CARDS.filter((k) => k !== G.card?.k))[0], team: 1 - lead } : null, at: "face", tries: 0 }); K.changed(); label(); sides(); main(""); say(""); bubble("");
        const x = R.mult(G.round); sfx("horn"); card(`<h2>${t("y_round", { n: G.round })}</h2><p>${t("y_x" + x)}</p>`, "x" + x); await wait(2600);
        if (G.card) { const c = G.card; card(`<p>${t("y_card", { t: team(c.team) })}</p>`); sfx("drum"); await wait(2600); sfx("coin"); const v = { t: team(c.team), n: R.SUN }; card(`${luck(c.k, t(c.k === "sun" ? "y_sun_n" : "y_" + c.k))}<p>${t(`y_${c.k}_d`, v)}</p>`, "lucky"); await wait(5000); } K.show("");
      }
      if (G.at === "face") {
        const o = [0, 1].map((n) => { const l = G.order[n].filter(P); return l[G.duels % l.length]; }), duo = o.filter(Boolean); G.duels++; board(); sides();
        card(`<h2>${t("y_face")}</h2><div class="sv-vs">${duo.map((id) => `<div class="sv-p" style="--c:${COLORS[P(id).col]}">${actor(P(id).av, { mask: false, mood: "evil" })}<b>${esc(P(id).name)}</b></div>`).join("<i>VS</i>")}</div>`); sfx("gavel"); await wait(2800); K.show("");
        say(t("y_face2", { a: nm(duo[0]), b: duo[1] ? nm(duo[1]) : "" })); bubble(t("y_think"), "hm"); const got = await ask("face", duo, wait), d = R.duel(Q(), duo.map((id) => ({ id, say: got[id]?.say ?? "", ms: got[id]?.ms ?? 1e9 }))); say("");
        for (const x of [...d.r].sort((a, b) => a.ms - b.ms)) { bubble(`<small>${nm(x.id)}</small>${x.say ? `“${esc(x.say)}”` : t("y_empty")}`); sfx("drum"); await wait(2000); if (x.i < 0) { sfx("nope"); bubble(`“${esc(x.say) || "…"}”<small>${t("y_miss")}</small>`, "bad", "shock"); } else { if (!G.open.includes(x.i)) { G.open.push(x.i); P(x.id).pts += Q().a[x.i].p * R.mult(G.round); } flip(x.i); sfx(x.i ? "coin" : "win"); bubble(x.i ? t("y_hit", { n: x.i + 1 }) : t("y_top"), "good"); } K.changed(); await wait(1700); }
        if (d.win) { G.boss = d.win; G.at = "choose"; say(t("y_wins", { a: nm(d.win) })); sfx("split"); bubble(quip("good"), "good"); await wait(1900); }
        else if (++G.tries < 2) { bubble(t("y_nobody"), "bad", "shock"); await wait(2200); }
        else { G.lead = G.round % 2; G.at = "play"; bubble(t("y_forced", { t: team(G.lead) }), "bad"); await wait(2400); star(); }
        K.changed();
      }
      if (G.at === "choose") {
        const mine = G.teams[G.boss]; say(t("y_choose", { a: nm(G.boss) })); bubble(t("y_playq"), "hm"); const c = (await ask("choose", [G.boss], wait))[G.boss]?.say; G.lead = c === "pass" ? 1 - mine : mine; if (!mates(G.lead).length) G.lead = mine; G.at = "play"; G.ideas = {}; sfx("turn");
        bubble(c === "pass" ? t("y_passes", { a: nm(G.boss), t: team(G.lead) }) : t("y_plays", { t: team(G.lead) }), "good"); K.changed(); sides(); await wait(2200); await star(wait);
      }
      while (G.at === "play") {
        if (G.open.length === Q().a.length) { G.at = "paid"; G.winner = G.lead; G.how = "clean"; break; } if (G.strikes >= R.strikesFor(G.lead, G.card)) { G.at = "steal"; G.shots = 0; K.changed(); break; }
        const id = next(G.lead); if (!id) { G.strikes = 9; continue; } mates(G.lead).forEach((x) => delete G.ideas[x]); K.changed(); const r = await turn("say", id, wait, t("y_turn", { a: nm(id) }));
        if (r !== "hit") { G.strikes++; K.changed(); sides(); slap(G.strikes); sfx("crash"); bubble(quip("bad"), "bad", "evil"); await wait(2300); }
      }
      if (G.at === "steal") {
        const n = 1 - G.lead, id = next(n); if (id && G.shots < R.triesFor(n, G.card)) {
          if (G.shots) { bubble(t("y_again"), "good"); await wait(1800); } sfx("horn"); const r = await turn("steal", id, wait, t("y_steal", { a: nm(id), t: team(n) })); if (r === "hit") { G.winner = n; G.how = "stole"; G.at = "paid"; } else { G.shots++; delete G.ideas[id]; slap(1); sfx("crash"); await wait(1700); G.at = "steal"; } K.changed(); continue;
        } G.winner = G.lead; G.how = "kept"; G.at = "paid"; K.changed();
      }
      if (G.at === "paid") {
        const n = G.winner, pts = R.worth(Q(), G.open, G.round), sun = G.card?.k === "sun" && G.card.team === n; bank(n, pts + (sun ? R.SUN : 0)); G.at = "rest"; K.changed(); sides(); ui["t" + n].classList.add("cheer"); say(""); sfx(G.how === "kept" ? "split" : "win");
        bubble(t({ clean: "y_clean", stole: "y_stole", kept: "y_kept" }[G.how], { t: team(n), n: pts }) + (sun ? `<small>☀️ ${t("y_sun", { n: R.SUN })}</small>` : ""), "good"); if (G.how !== "kept") confetti(); await wait(3600); ui.fx.innerHTML = "";
      }
      if (G.at === "rest") {
        const rest = Q().a.map((_, i) => i).filter((i) => !G.open.includes(i)).reverse(); if (rest.length) { say(""); bubble(t("y_rest"), "hm"); await wait(1100); for (const i of rest) { flip(i, true); sfx("tap"); await wait(1300); } await wait(1200); }
        G.at = "new"; G.lead = null; G.strikes = 0; G.card = G.card && { ...G.card, team: -1 }; K.changed(); sides(); await wait(1000);
      }
      if (G.at === "final") { await last(wait); return podium(); }
    }
  });
  async function star(wait) { if (G.card?.k !== "star" || G.card.team !== G.lead || G.gift === G.round * 100 + G.game) return; G.gift = G.round * 100 + G.game; const i = Q().a.map((_, j) => j).filter((j) => !G.open.includes(j)).at(-1); if (i === undefined) return; G.open.push(i); flip(i); sfx("morning"); K.changed(); if (wait) { bubble(`⭐ ${t("y_star")}`, "good"); await wait(1900); } }

  /* the jackpot */
  function sheet() { if (G.phase !== "final") return; const b = Object.entries(G.bets).filter(([id]) => P(id)), y = b.filter((x) => x[1]).length; main(`<div class="sv-duo n${G.pair.length}">${G.pair.filter(P).map((id) => `<div class="sv-p big" style="--c:${COLORS[P(id).col]}">${actor(P(id).av, { mask: false, mood: "talk" })}<b>${esc(P(id).name)}</b><div class="sv-dots">${Array.from({ length: R.QUICK }, (_, i) => `<i class="${i < (G.fin[id]?.length ?? 0) ? "on" : ""}"></i>`).join("")}</div></div>`).join("")}</div>${b.length ? `<p class="sv-bets">${t("y_bets", { a: y, b: b.length - y })}</p>` : ""}`, "duo"); }
  async function last(wait) {
    label(); sides(); if (!G.qs) { const l = G.players.filter((p) => G.teams[p.id] === G.champ); G.pair = R.champions(l.map((p) => p.id), Object.fromEntries(l.map((p) => [p.id, p.pts]))); G.qs = fresh(R.QUICK); G.fin = {}; G.bets = {}; G.result = null; K.changed(); }
    G.pair = G.pair.filter(P); const goal = G.pair.length > 1 ? R.JACKPOT : R.SOLO_JACKPOT;
    if (!G.result) {
      main(""); bubble(""); say(""); sfx("horn"); card(`<small>${t("y_champ", { t: t("y_t" + G.champ) })}</small><h2>${t("y_final")}</h2><p>${G.pair.length > 1 ? t("y_final2", { a: nm(G.pair[0]), b: nm(G.pair[1]), n: goal }) : t("y_final1", { a: G.pair[0] ? nm(G.pair[0]) : "", n: goal })}</p>${G.pair.length > 1 ? `<p>${t("y_final3")}</p>` : ""}`, "jack"); confetti(); await wait(8000); K.show(""); ui.fx.innerHTML = "";
      say(t("y_go")); G.fin = {}; G.bets = {}; G.phase = "final"; bubble(t("y_need", { n: goal }), "hm"); sheet(); await ask("final", [...G.pair], wait, () => G.pair.every((id) => !P(id) || G.fin[id]?.length >= R.QUICK)); G.result = R.jackpot(G.qs, G.pair.map((id) => G.fin[id] ?? [])); G.pair.forEach((id, c) => { if (P(id)) P(id).pts += G.result.rows.reduce((s, x) => s + x[c].p, 0); }); K.changed();
    }
    const r = G.result; let sum = 0; say(t("y_open")); bubble(t("y_need", { n: r.goal }), "hm"); main(`<div class="sv-sheet n${G.pair.length}"><div class="sv-line names5"><span></span>${G.pair.map((id) => `<span>${P(id) ? nm(id) : ""}</span>`).join("")}</div>${G.qs.map((q, n) => `<div class="sv-line"><p>${L(R.byId(q).q)}</p>${G.pair.map((_, c) => `<div class="sv-cell" data-c="${n}-${c}"></div>`).join("")}</div>`).join("")}<div class="sv-sum"><small>${t("y_total")}</small><b>0</b><small>/ ${r.goal}</small><u><i></i></u></div></div>`, "sheet"); await wait(1600);
    for (let c = 0; c < G.pair.length; c++) for (let n = 0; n < R.QUICK; n++) {
      const x = r.rows[n][c], e = $(`[data-c="${n}-${c}"]`, ui.main); e.innerHTML = `<b>${x.say ? esc(x.say) : "—"}</b><em>…</em>`; e.classList.add("say"); sfx("tap"); await wait(1100); $("em", e).textContent = x.twice ? "🔁" : x.p; e.classList.add(x.p ? "ok" : "no"); sfx(x.p ? "coin" : "nope"); if (x.twice) bubble(t("y_same"), "bad", "shock"); const was = sum; sum += x.p; $(".sv-sum b", ui.main).textContent = sum; $(".sv-sum i", ui.main).style.width = Math.min(100, (sum / r.goal) * 100) + "%";
      if (was < r.goal && sum >= r.goal) { sfx("win"); bubble(t("y_won"), "good"); say(t("y_won")); confetti(); await wait(2600); } else await wait(1100);
    }
    if (sum < r.goal) { sfx("curse"); bubble(t("y_lost", { n: sum }), "bad", "shock"); } await wait(3400);
  }
  function podium() {
    const n = G.champ, win = G.order[n].filter(P), r = [...G.players].sort((a, b) => b.pts - a.pts), best = r.filter((p) => p.pts === r[0].pts).map((p) => p.id), jack = G.result?.total >= G.result?.goal; ui.fx.innerHTML = ""; G.phase = "podium"; G.who = []; G.step++; K.crown(win); K.changed(); snd.playMusic(false); sfx("win"); say(""); label(); main(""); bubble(""); sides();
    K.show(`<h2>🏆 ${t("y_champ", { t: t("y_t" + n) })} <small>${G.score[n]} – ${G.score[1 - n]}</small><br><small>${jack ? "💰 " + t("y_jack") : t("y_nojack", { n: G.result?.total ?? 0, g: G.result?.goal ?? R.JACKPOT })}</small></h2><div class="sv-win t${n} n${win.length}">${win.map((id) => `<div class="sv-p" style="--c:${COLORS[P(id).col]}">${actor(P(id).av, { mask: false, mood: "talk" })}<b>${esc(P(id).name)}</b><small>${t("y_pts", { n: P(id).pts })}</small></div>`).join("")}</div>
      <p class="rest">⭐ ${t("y_mvp", { a: names(best), n: r[0].pts })}</p>${G.players.length > win.length ? `<p class="rest">${G.order[1 - n].filter(P).map((id) => `${esc(P(id).av)} ${esc(P(id).name)} (${P(id).pts})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium"); confetti(); $("[data-again]", app).onclick = () => K.start(); $("[data-lob]", app).onclick = K.toLobby;
  }
  frame(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
