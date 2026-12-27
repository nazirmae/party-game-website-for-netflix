// Apagón on the big screen: the building, the tunnel under it and the guard outside. Rules in apagon-rules.js, stories in apagon-bank.js.
import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { inLang } from "./rules.js"; import { actor } from "./cast.js";
import * as R from "./apagon-rules.js"; import { DILEMMAS, NIGHTS, JOBS, FLAWS, CARRY } from "./apagon-bank.js"; import { guard, truck } from "./apagon-art.js";
const { sfx } = snd; export const ICONS = { food: "🥫", batt: "🔋", dig: "⛏️", spy: "👀", steal: "😈", cave: "🧨" }, WHY = { on: "🚚", stash: "🎒", star: "⭐", miss: "🎯", snitch: "🐀", right: "🔎" };

export function runApagon(app, room) {
  if (room.game && room.game.ver !== 1) room = { ...room, game: null };
  const K = createKit(app, room, {
    app: "apagon", min: 3, noBots: true, how: ["o_how1", "o_how2", "o_how3", "o_how4"], option: { key: "len", label: "o_len", values: R.LENGTHS }, fast: () => G.phase !== "lobby" && G.phase !== "podium",
    fresh: { ver: 1, len: 4, at: "intro", step: 0, who: [], ans: {} }, player: { pts: 0, star: 0, stash: 0 }, frame, state, act, begin,
  });
  const { G, P, nm, names } = K, ui = {}, L = (s) => inLang(s, getLang()), here = () => G.players.map((p) => p.id), D = () => G.d, only = (l) => l.filter(P);
  let end = 0, secs = 1;
  const persona = (id) => { const w = D().who[id]; return { e: JOBS[w.j].e, n: JOBS[w.j].n, f: FLAWS[w.f], c: CARRY[w.c], p: JOBS[w.j].p }; }, fits = () => R.seats(here().length, D().dug >= D().goal);
  function state() {
    const on = !["lobby", "podium"].includes(G.phase) && G.d; return { step: G.step, secs, left: Math.max(0, end - Date.now()), who: G.who, done: Object.keys(G.ans), jail: G.jail ?? null, q: G.phase === "dil" ? D().q[G.round - 1] : null, pat: G.phase === "check" ? { k: G.pat.k, set: G.pat.set ?? null, n: G.pat.ans.length, at: G.pat.k === "find" ? +G.pat.ans : 0 } : null, on: G.on ?? [], pick: G.phase === "board" ? (fits() >= 3 ? 2 : 1) : 0,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: G.phase === "podium" ? p.pts : 0, place: 1 + G.players.filter((q) => q.pts > p.pts).length, who: on ? D().who[p.id] : null })),
      ...(on ? { hands: Object.fromEntries(G.players.map((p) => [p.id, { snitch: D().snitch === p.id, m: D().who[p.id].m, k: R.need(G.len), stash: p.stash, star: p.star, spy: only((G.spy?.[p.id] ?? []).map((x) => x.id)).map((id) => G.spy[p.id].find((x) => x.id === id)) }])) } : {}) };
  }
  function begin() { const seen = saved.get("gpApagon") ?? []; G.players.forEach((p) => Object.assign(p, { pts: 0, star: 0, stash: 0, log: R.log() })); G.d = R.deal(here(), G.len, seen); const now = R.seenNow(G.d, here()); saved.set("gpApagon", [...seen.filter((x) => !now.includes(x)), ...now].slice(-130)); Object.assign(G, { round: 0, at: "intro", jail: null, spy: {}, on: null, right: [], spoke: [], swap: null, scored: false }); show(); }

  /* drawing */
  function frame() {
    app.className = "stage apa"; app.innerHTML = `<div class="bo-sky"><i></i></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><div class="bo-house"></div><div class="bo-stock"></div><div class="bo-guard">${guard}</div><div class="bo-under"><div class="bo-tun"><span>⛏️</span></div><b class="bo-pc"></b><div class="bo-truck">${truck}</div></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const [k, q] of Object.entries({ isl: ".isl", caption: ".caption", clock: ".clock", house: ".bo-house", stock: ".bo-stock", guard: ".bo-guard", tun: ".bo-tun", pc: ".bo-pc", fx: ".fx" })) ui[k] = $(q, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, label = () => { ui.isl.innerHTML = !G.round || ["lobby", "podium"].includes(G.phase) ? "" : t("o_n", { a: Math.min(G.round, G.len), b: G.len }); };
  const off = () => ["lobby", "podium"].includes(G.phase);
  function house() { ui.house.style.setProperty("--n", G.players.length < 5 ? 2 : G.players.length < 7 ? 3 : 4); ui.house.innerHTML = G.players.map((p) => `<div class="bo-win ${G.jail === p.id ? "jail" : ""} ${G.on && !G.on.includes(p.id) ? "gone" : ""}" style="--c:${COLORS[p.col]}"><div class="bo-in">${actor(p.av, { mask: false })}</div><b>${esc(p.name)}</b>${G.ans[p.id] ? "<i>✔</i>" : ""}</div>`).join(""); }
  function stock(old) {
    if (off() || !G.d) { ui.stock.innerHTML = ""; return; } const d = D(), n = here().length, pc = Math.min(100, Math.round((d.dug / d.goal) * 100)), ch = (k) => (old && old[k] !== d[k] ? `<u class="${d[k] > old[k] ? "up2" : "dn2"}">${d[k] > old[k] ? "+" : "−"}${Math.abs(d[k] - old[k])}</u>` : "");
    ui.stock.innerHTML = [["food", R.eats(n)], ["batt", R.light(n)]].map(([k, x]) => `<div class="${d[k] < x ? "low" : ""}"><i>${ICONS[k]}</i><div><b>${d[k]}</b> ${t("o_" + k)}<small>${t("o_eat", { n: x })}</small></div>${ch(k)}</div>`).join("") + `<div><i>⛏️</i><div><b>${Math.min(d.dug, d.goal)}/${d.goal}</b> ${t("o_tun")}</div>${ch("dug")}</div>`;
    ui.tun.style.width = `${8 + pc * 0.7}%`; ui.pc.textContent = pc + "%";
  }
  const scene = (old) => { label(); house(); stock(old); }, card = (html, cls = "") => K.show(`<div class="banner bo-note ${cls}">${html}</div>`, "intro"), night = (y) => app.classList.toggle("night", y);
  const fxs = (x) => Object.entries(x).filter(([, v]) => v).map(([k, v]) => `<em class="${v > 0 ? "yes" : "no"}">${{ f: "🥫", b: "🔋", d: "⛏️", s: "⭐" }[k]} ${v > 0 ? "+" : "−"}${Math.abs(v)}</em>`).join("");
  const confetti = (n = 50) => { for (let i = 0; i < n; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2}s;background:${COLORS[i % 8]}"></i>`); };
  const stars = (id, n) => { const p = P(id); if (p) p.star = Math.max(0, p.star + n); }, give = (x) => { const old = { ...D() }; Object.assign(D(), R.apply(D(), x)); if (x.s) here().forEach((id) => stars(id, x.s)); return old; };

  /* phones */
  function act(id, a) {
    if (a.kind !== "do" || !P(id) || a.n !== G.step || !G.who.includes(id) || G.ans[id]) return; const s = String(a.say ?? ""), to = String(a.to ?? ""), other = to !== id && !!P(to);
    const ok = { read: s === "ok", dil: s === "0" || s === "1", work: s === "spy" ? other : G.jail !== id && (["food", "batt", "dig", "steal"].includes(s) || (s === "cave" && D().snitch === id)), check: s.length > 0 && s.length < 9, vote: to === "-" || other, talk: s === "ok", board: s.split(",").every((x) => +x >= 0 && G.players[+x] && G.players[+x].id !== id && s !== ""), last: G.on?.includes(to) }[G.phase];
    if (!ok) return; G.ans[id] = { say: s, to }; sfx("lock"); house(); K.changed();
  }
  const calm = () => { Object.assign(G, { phase: "show", who: [], ans: {}, step: G.step + 1 }); ui.clock.hidden = true; K.changed(); house(); };
  let was = -1; const tick = (hot = 5) => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); ui.clock.hidden = false; if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= hot); if (s && s <= hot) sfx("tick"); } };
  async function ask(name, who, s, wait) { Object.assign(G, { phase: name, who, ans: {}, step: G.step + 1 }); secs = s; end = Date.now() + s * 1000; K.changed(); house(); for (;;) { tick(); if (who.every((id) => !P(id) || G.ans[id]) || Date.now() > end + 1400) break; await wait(120); } const out = { ...G.ans }; calm(); return out; }

  /* the show. Saved at every step, so a reload only repeats the current part. */
  const go = (at) => { G.at = at; K.changed(); };
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("apagon"); G.phase = "show"; K.changed(); scene(); const n = () => here().length, d = D(), rnd = Math.random;
    for (;;) {
      night(["check", "sup", "vote"].includes(G.at)); scene();
      if (G.at === "intro") {
        night(true); sfx("fuse"); card(`<i>🔌</i><h2>${t("o_intro")}</h2><p>${t("o_intro2", { n: G.len })}</p>`, "dark"); await wait(5500);
        K.show(`<div class="board bo-meet"><h2>${t("o_meet")}</h2><div>${G.players.map((p, i) => { const w = persona(p.id); return `<article style="--c:${COLORS[p.col]};--i:${i}"><i>${w.e}</i><div><b>${esc(p.name)}</b><p><strong>${L(w.n)}</strong> ${L(w.f)}, ${t("o_carry", { x: L(w.c) })}</p></div></article>`; }).join("")}</div><p class="bo-foot">🤫 ${t("o_check")} ${t("o_maybe")}</p></div>`, "stand"); await ask("read", here(), 45, wait); await wait(800); K.show(""); G.round = 1; go("dil"); continue;
      }
      if (G.at === "dil") {
        say(t("o_choose")); const q = DILEMMAS[d.q[G.round - 1]]; sfx("morning"); card(`<small>${t("o_day", { a: G.round })}</small><i>${q.e}</i><h2>${L(q.q)}</h2><div class="bo-ab"><span>${L(q.o[0].t)}</span><span>${L(q.o[1].t)}</span></div>`); const a = Object.values(await ask("dil", here(), 25, wait)).map((x) => +x.say), k = R.pickOf(a), tie = a.filter((x) => x).length * 2 === a.length, o = q.o[k], old = give(o.x); G.old = old; go("work");
        sfx(Object.values(o.x).reduce((x, y) => x + y, 0) > 0 ? "coin" : "nope"); stock(old); say(""); card(`<small>${tie ? t("o_tie") : ""}</small><i>${q.e}</i><h2>${L(o.t)}</h2><p>${L(o.r)}</p><div class="bo-fx">${fxs(o.x)}</div>`, "tell"); await wait(5000); K.show("");
      }
      if (G.at === "work") {
        G.spy = {}; scene(); say(t("o_work")); K.show(`<div class="bo-jobs">${R.JOBSDO.map((k) => `<div><i>${ICONS[k]}</i>${t("o_a_" + k)}</div>`).join("")}<p>${t("o_work2")}</p></div>`, "bo-low"); const a = await ask("work", here(), 40, wait), did = Object.fromEntries(Object.entries(a).filter(([id]) => P(id)).map(([id, x]) => [id, { a: x.say, to: x.to }])), old = { ...d }, r = R.work(d, did, d.who);
        for (const [id, x] of Object.entries(did)) { const l = P(id).log; l[x.a]++; if (x.a === "spy" && !l.seen.includes(x.to)) l.seen.push(x.to); } Object.entries(r.stash).forEach(([id, k]) => P(id) && (P(id).stash += k)); Object.assign(d, { food: r.food, batt: r.batt, dug: r.dug }); G.spy = r.spy; G.jail = null; go("check"); K.show(""); say(t("o_res")); stock(old); house(); sfx("drum");
        K.show(`<div class="board bo-res"><h2>${t("o_res")}</h2>${["food", "batt", "dig"].map((k, i) => `<div style="--d:${i * 0.9 + 0.3}s"><i>${ICONS[k]}</i><span>${t("o_went", { n: r.n[k] })}</span><b>+${r.got[k]}</b></div>`).join("")}<div style="--d:3s"><i>❓</i><span>${t("o_els", { n: n() - r.n.food - r.n.batt - r.n.dig })}</span></div>${r.cave ? `<div class="bad" style="--d:4.2s"><i>🧨</i><span>${t("o_cave")}</span><b>−${r.cave}</b></div>` : ""}<div class="${r.gone ? "bad" : ""}" style="--d:5s"><i>${r.gone ? "🕳️" : "🤔"}</i><span>${r.gone ? t(r.gone === 1 ? "o_gone1" : "o_gone", { n: r.gone }) : t("o_clean")}</span></div></div>`, "stand"); await wait(4200); if (r.cave) sfx("crash"); await wait(900); if (r.gone) sfx("curse"); await wait(5600); K.show("");
      }
      if (G.at === "check") {
        const k = d.checks[G.round - 1]; G.pat = R.check(k, G.round); night(true); say(t("o_guard")); sfx("horn"); ui.guard.classList.add("walk"); card(`<i>🚨</i><h2>${t("o_c_" + k)}</h2><p>${t(`o_c_${k}_d`)}</p>`, "dark"); await wait(4200); K.show("");
        if (k === "memo") { card(`<h2>${t("o_c_memo")}</h2><div class="bo-pass">${[...G.pat.ans].map((x, i) => `<i style="--d:${i * 0.7}s">${G.pat.set[+x]}</i>`).join("")}</div>`, "dark"); await wait(2600 + G.pat.ans.length * 1100); K.show(""); }
        if (k === "count") { const c = +G.pat.ans; K.show(`<div class="bo-lamps">${Array.from({ length: c }, (_, i) => `<i style="--d:${(i * 0.62 + rnd() * 0.35).toFixed(2)}s;--y:${Math.round(rnd() * 70)}%;--s:${(1.7 + rnd() * 1.3).toFixed(1)}s;--k:${i % 2 ? -1 : 1}">🔦</i>`).join("")}</div>`, "bo-road"); await wait(c * 620 + 3500); K.show(""); }
        say(t("o_go")); K.show(`<div class="bo-now">${t("o_c_" + k)}</div>`, "bo-low"); const a = await ask("check", here(), k === "hold" ? 11 : k === "find" ? 9 : 14, wait), ok = here().filter((id) => a[id]?.say === G.pat.ans), no = here().filter((id) => !ok.includes(id)), c = R.caught(ok.length, n()), old = { ...d }; ok.forEach((id) => { P(id).log.quiet++; stars(id, 1); }); d.dug = Math.max(0, d.dug - c); go("sup"); ui.guard.classList.remove("walk"); stock(old); say(""); sfx(c ? "crash" : "win");
        card(`${k === "count" ? `<small>🔦 × ${G.pat.ans}</small>` : k === "memo" ? `<small>${[...G.pat.ans].map((x) => G.pat.set[+x]).join(" ")}</small>` : ""}<h2>${t("o_g" + c)}</h2>${ok.length ? `<p>⭐ ${t("o_ok", { a: names(ok) })}</p>` : ""}${no.length ? `<p>🚨 ${t("o_nok", { a: names(no) })}</p>` : ""}`, c ? "bad" : "good"); await wait(5000); K.show("");
      }
      if (G.at === "sup") {
        const old = { ...d }, s = R.supper(d, n()), z = NIGHTS[d.z[G.round - 1]]; Object.assign(d, { food: s.food, batt: s.batt, dug: s.dug }); if (s.hungry) here().forEach((id) => stars(id, -1)); Object.assign(d, R.apply(d, z.x)); if (z.x.s) here().forEach((id) => stars(id, z.x.s)); const out = d.dug >= d.goal; go(out || G.round >= G.len ? "end" : G.round % 2 === 0 ? "vote" : "next"); stock(old); sfx(s.hungry || s.dark ? "curse" : "gavel");
        card(`<h2>${t("o_sup")}</h2><p class="${s.hungry ? "no" : ""}">🥫 ${t(s.hungry ? "o_hun" : "o_ate", { n: "−" + (old.food - s.food) })}</p><p class="${s.dark ? "no" : ""}">🔋 ${t(s.dark ? "o_dark" : "o_lit", { n: "−" + (old.batt - s.batt) })}</p>`, "dark"); await wait(4300); sfx("night"); card(`<i>${z.e}</i><h2>${L(z.t)}</h2><div class="bo-fx">${fxs(z.x)}</div>`, "dark"); await wait(4600); K.show("");
      }
      if (G.at === "vote") {
        say(t("o_vote")); card(`<i>🌙</i><h2>${t("o_vote")}</h2><p>${t("o_vote_d")}</p>`, "dark"); const a = await ask("vote", here(), 50, wait), v = Object.fromEntries(Object.entries(a).filter(([id, x]) => P(id) && (x.to === "-" || P(x.to))).map(([id, x]) => [id, x.to])), r = R.verdict(v); Object.entries(v).forEach(([id, to]) => { if (r.top.length === 1) P(id).log[to === r.top[0] ? "with" : "against"]++; }); let bag = 0; const old = { ...d };
        if (r.id) { const p = P(r.id); bag = p.stash; p.stash = 0; p.log.jail++; d.food += bag; G.jail = r.id; } go("next"); K.show(""); say(""); scene(old); sfx("drum"); const tally = Object.entries(r.c).sort((x, y) => y[1] - x[1]).map(([id, c]) => `<span>${id === "-" ? t("o_nob") : nm(id)} ${c}</span>`).join(""); card(`<div class="bo-tally">${tally}</div>`, "dark"); await wait(3000); sfx(r.id ? (bag ? "horn" : "nope") : "split");
        card(`${r.id ? `<div class="bo-who" style="--c:${COLORS[P(r.id).col]}">${actor(P(r.id).av, { mask: false, mood: "sad" })}</div>` : "<i>😮‍💨</i>"}<h2>${r.id ? t("o_jail", { a: nm(r.id) }) : t("o_nojail")}</h2>${r.id ? `<p>${bag ? "🎒 " + t("o_bagn", { n: bag }) : t("o_bag0")}</p>` : ""}`, "tell"); await wait(4600); K.show("");
      }
      if (G.at === "next") { G.round++; G.spy = {}; go("dil"); continue; }
      return finale(wait);
    }
  });
  const faces = (l, on) => `<div class="bo-faces ${on ? "on" : ""}">${only(l).map((id, i) => `<div style="--c:${COLORS[P(id).col]};--i:${i}">${actor(P(id).av, { mask: false, mood: on ? "talk" : "sad" })}<b>${esc(P(id).name)}</b>${G.cnt ? `<small>${t(G.cnt[id] === 1 ? "o_votes1" : "o_votes", { n: G.cnt[id] ?? 0 })}</small>` : ""}</div>`).join("")}</div>`;
  async function finale(wait) {
    const d = D(), out = d.dug >= d.goal; night(true); scene();
    if (G.at === "end") { G.jail = null; G.spoke = []; G.spy = {}; G.cnt = null; say(""); sfx(out ? "win" : "crash"); card(`<i>${out ? "🚚" : "⏰"}</i><h2>${t(out ? "o_done" : "o_fail")}</h2><p>${t(out ? "o_done2" : "o_fail2", { n: fits() })}</p>`, out ? "good" : "bad"); await wait(5500); K.show(""); go("pitch"); }
    if (G.at === "pitch") { for (const id of here()) if (!G.spoke.includes(id)) { const w = persona(id); sfx("tap"); say(t("o_pitch")); card(`<div class="bo-who" style="--c:${COLORS[P(id).col]}">${actor(P(id).av, { mask: false, mood: "talk" })}</div><h2>${t("o_pitch_d", { a: nm(id) })}</h2><p>${w.e} <b>${L(w.n)}</b> ${L(w.f)}, ${t("o_carry", { x: L(w.c) })}</p>`); await ask("talk", [id], 20, wait); G.spoke.push(id); K.changed(); } K.show(""); go("board"); }
    if (G.at === "board") {
      say(t("o_board")); card(`<i>🚚</i><h2>${t("o_board")}</h2><p>${t(out ? "o_done2" : "o_fail2", { n: fits() })}</p>`); const a = await ask("board", here(), 40, wait), ids = here(), max = fits() >= 3 ? 2 : 1, v = Object.fromEntries(Object.entries(a).map(([id, x]) => [id, [...new Set(x.say.split(",").map((i) => G.players[+i]?.id))].filter((x) => x && x !== id).slice(0, max)])), b = R.board(ids, v, fits()); G.on = b.on; G.cnt = b.c; go("last"); sfx("drum"); K.show(""); say(""); await wait(1500); sfx("horn"); house();
      card(`<h2>🚚 ${t("o_on")}</h2>${faces(G.on, true)}<h3>${t("o_off")}</h3>${faces(ids.filter((id) => !G.on.includes(id)))}`, "wide"); await wait(6500); K.show("");
    }
    if (G.at === "last") {
      const left = here().filter((id) => !G.on.includes(id)); if (left.length && only(G.on).length) { say(t("o_last")); card(`<i>☝️</i><h2>${t("o_last")}</h2><p>${t("o_last_d")}</p>${faces(G.on, true)}`, "wide dark"); const a = await ask("last", left, 35, wait), hit = left.filter((id) => P(id) && a[id]?.to === d.snitch && d.snitch); G.right = hit; if (hit.length) { G.swap = [hit[Math.floor(Math.random() * hit.length)], d.snitch]; G.on = [...G.on.filter((x) => x !== d.snitch), G.swap[0]]; } } go("tell");
    }
    if (G.at === "tell") {
      K.show(""); say(""); house(); const s = d.snitch && P(d.snitch); sfx("drum"); card(`<h2>${t("o_was")}</h2><div class="bo-dots">🐀</div>`, "dark"); await wait(3600); sfx(s ? "boom" : "split"); card(s ? `<div class="bo-who" style="--c:${COLORS[s.col]}">${actor(s.av, { mask: false, mood: "shock" })}</div><h2>${nm(s.id)}</h2>${s.log.cave ? `<p>🧨 ${t("o_sab", { n: s.log.cave })}</p>` : ""}` : `<i>😅</i><h2>${t("o_wasno")}</h2>`, "bad"); await wait(4600);
      if (s) { card(`<h2>${G.swap && P(G.swap[0]) ? t("o_swap", { a: nm(G.swap[0]), b: nm(G.swap[1]) }) : t("o_noswap")}</h2>`, G.swap ? "good" : "dark"); await wait(3400); } night(false); app.classList.add("lit"); sfx("win"); confetti(); card(`<i>💡</i><h2>${t("o_lights")}</h2>`, "good"); await wait(3600); go("count");
    }
    if (G.at === "count") {
      if (!G.scored) { G.bill = Object.fromEntries(G.players.map((p) => [p.id, R.score(p, d, G.len, G.on, G.right)])); G.players.forEach((p) => (p.pts = G.bill[p.id].reduce((x, [, v]) => x + v, 0))); G.scored = true; K.changed(); }
      K.show(`<div class="board bo-bill"><h2>${t("o_final")}</h2>${[...G.players].sort((a, b) => a.pts - b.pts).map((p, i) => `<div style="--c:${COLORS[p.col]};--d:${i * 0.8 + 0.3}s"><b>${esc(p.name)}</b><span>${G.bill[p.id].map(([k, v]) => `<i>${WHY[k]} ${v}</i>`).join("")}</span><em>${p.pts}</em></div>`).join("")}<p class="bo-foot">${Object.keys(WHY).map((k) => `${WHY[k]} ${t("o_s_" + k)}`).join(" &nbsp; ")}</p></div>`, "stand"); await wait(6500 + G.players.length * 900); K.show("");
    }
    podium();
  }
  function podium() {
    const r = [...G.players].sort((a, b) => b.pts - a.pts), win = r.filter((p) => p.pts === r[0].pts).map((p) => p.id), pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length; app.classList.add("lit"); G.phase = "podium"; G.who = []; G.step++; K.crown(win); K.changed(); snd.playMusic(false); sfx("win"); say(""); scene();
    K.show(`<h2>💡 ${t(win.length > 1 ? "o_champs" : "o_champ", { a: names(win) })}</h2><div class="pod">${[r[1], r[0], r[2]].map((p, i) => (p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}">${actor(p.av, { mask: false, mood: i === 1 ? "talk" : "" })}<div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>⭐ ${p.pts}</span></div></div>` : "")).join("")}</div>${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${p.pts})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium"); confetti(); $("[data-again]", app).onclick = () => K.start(); $("[data-lob]", app).onclick = K.toLobby;
  }
  frame(); house(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
