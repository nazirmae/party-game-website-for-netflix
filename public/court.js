// The Court Case on the big screen: a jury, a judge with little patience, and five rounds of evidence. Rules in court-rules.js.
import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle, inLang } from "./rules.js"; import { actor } from "./cast.js";
import * as R from "./court-rules.js"; import { byId } from "./court-cases.js"; import { EVENTS } from "./court-stories.js"; import { face, gavel, JUDGE } from "./court-art.js";
const { sfx } = snd, SECS = { read: 45, hunch: 40, talk: 100, last: 130, accuse: 30 };

export function runCourt(app, room) {
  if (room.game && room.game.ver !== 1) room = { ...room, game: null };
  const K = createKit(app, room, {
    app: "court", min: 2, noBots: true, how: ["j_how1", "j_how2", "j_how3", "j_how4"], option: { key: "cases", label: "j_len", values: [3, 5, 7] }, fast: () => ["talk", "read"].includes(G.phase),
    fresh: { ver: 1, cases: 3, level: 1, favors: 0, at: "new", rd: 1, step: 0, who: [], ans: {}, solved: 0 }, player: { pts: 0 }, frame, state, act, begin,
  });
  const { G, P, nm, names } = K, ui = {}, L = (s) => inLang(s, getLang()), C = () => byId(G.cs), choice = (c, i) => (c.trial ? t(i ? "j_not" : "j_guilty") : L(c.people[i][0] + (c.people[i][0].includes("|") ? "" : "|" + c.people[i][0])));
  const pname = (c, i) => (c.people[i][0].includes("|") ? L(c.people[i][0]) : c.people[i][0]), here = () => G.players.map((p) => p.id);
  let end = 0, secs = 1, wake = () => {};
  function state() {
    const on = !["lobby", "podium"].includes(G.phase), dealt = on && G.hands, known = (id) => (G.hands[id] ?? []).filter(([r]) => r <= G.rd);
    return { step: G.step, secs, left: Math.max(0, end - Date.now()), who: G.who, done: G.phase === "talk" ? here().filter((id) => G.votes[id]?.lock) : Object.keys(G.ans), cs: on ? G.cs : null, rd: G.rd, shown: G.shown ?? 0, level: G.level, favors: G.favors, used: G.used ?? {}, lab: !!G.used?.lab, bribe: !!G.briber, need: R.needed(G.players.length, !!G.briber),
      votes: on ? G.votes : {}, players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, place: 1 + G.players.filter((q) => q.pts > p.pts).length })),
      ...(dealt ? { hands: Object.fromEntries(here().map((id) => [id, { clues: known(id), bribed: id === G.briber }])) } : {}) };
  }
  function begin() { G.players.forEach((p) => (p.pts = 0)); Object.assign(G, { round: 0, at: "new", solved: 0, cs: null, hands: null, briber: null }); show(); }

  /* drawing */
  function frame() {
    app.className = "stage ct"; app.innerHTML = `<div class="ct-wall"><i></i><i></i><i></i><i></i></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><main class="ct-main"></main><div class="ct-jury"></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const [k, q] of Object.entries({ isl: ".isl", caption: ".caption", clock: ".clock", main: ".ct-main", jury: ".ct-jury", fx: ".fx" })) ui[k] = $(q, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, main = (html, cls = "") => { ui.main.className = "ct-main " + cls; ui.main.innerHTML = html; };
  const judge = (mood = "") => `<div class="ct-judge">${face(JUDGE, mood)}<div>${gavel}</div></div>`, bang = () => { sfx("gavel"); $(".ct-gavel", app)?.classList.remove("on"); void app.offsetWidth; $(".ct-gavel", app)?.classList.add("on"); };
  function jury() { ui.jury.innerHTML = G.players.map((p, i) => { const l = G.phase === "talk" ? G.votes[p.id]?.lock : G.ans[p.id] ? "v" : ""; return `<div class="ct-j ${l ? "l-" + l : ""}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--i:${i}">${actor(p.av, { mask: false })}<b>${esc(p.name)}</b><em>${l === "v" ? "✔" : l === "n" ? "🔎" : ""}</em></div>`; }).join(""); }
  const label = () => { ui.isl.innerHTML = G.phase === "lobby" || G.phase === "podium" ? "" : `${t("j_case", { a: G.round, b: G.cases })}<br><small>${t("j_lv", { n: G.level })} · ${t("j_round", { n: G.rd })}</small>`; };
  const pins = (i) => here().filter((id) => G.votes[id]?.pin === i).map((id) => `<i class="${G.votes[id].lock === "v" ? "sure" : ""}" style="--c:${COLORS[P(id).col]}">${esc(P(id).av)}</i>`).join("");
  const person = (c, i, cls = "") => { const [, job, look, says] = c.people[i], lie = G.used?.lie; return `<div class="ct-p ${cls}" data-p="${i}">${face(look)}<div><b>${esc(pname(c, i))}</b><small>${L(job)}</small><p>“${L(says)}”</p>${lie?.i === i ? `<em class="${lie.lie ? "liar" : "true"}">${t(lie.lie ? "j_lied" : "j_truth", { a: "" }).trim()}</em>` : ""}</div>${c.trial ? "" : `<span class="ct-pins">${pins(i)}</span>`}</div>`; };
  const crowd = (c, cls = "") => `<div class="ct-people n${c.people.length} ${cls}">${c.people.map((_, i) => person(c, i)).join("")}</div>`;
  const pads = (c) => (c.trial ? `<div class="ct-pads">${[0, 1].map((i) => `<div class="ct-pad p${i}" data-c="${i}"><b>${t(i ? "j_not" : "j_guilty")}</b><span class="ct-pins">${pins(i)}</span></div>`).join("")}</div>` : "");
  const exhibit = (c, r, cls = "") => { const [k, i, ti, l] = c.ex[r - 2]; return `<div class="ct-ex k-${k} ${cls}"><header><span>${i}</span><div><small>${t("j_ev", { n: "ABC"[r - 2] })}</small><b>${L(ti)}</b></div></header>${l.map((x) => `<p>${L(x)}</p>`).join("")}</div>`; };
  const labCard = (c) => (G.used?.lab ? `<div class="ct-lab"><b>🔬 ${t("j_labr")}</b><p>${L(c.lab)}</p></div>` : "");
  const foot = () => `<div class="ct-foot">${G.rd === R.LAST ? "" : `<span>${t(G.briber ? "j_need1" : "j_need")}</span>`}<span class="ct-fav">⭐ ${t("j_fav", { n: G.favors })}</span></div>`;
  function board() { // the table everybody talks around; redrawn on every vote
    const c = C(); if (G.rd === R.LAST) main(`<div class="ct-left">${pads(c)}${crowd(c, "slim")}</div><div class="ct-all">${c.cl.flat().map(([x], i) => `<div style="--i:${i}">${L(x)}</div>`).join("")}</div>${foot()}`, "talk final");
    else main(`<div class="ct-left">${pads(c)}${crowd(c)}</div><div class="ct-right">${exhibit(c, G.rd)}${labCard(c)}</div>${foot()}`, "talk" + (G.used?.lab ? " has-lab" : ""));
  }
  function repin() { const c = C(); for (const i of R.options(c)) { const e = $(c.trial ? `[data-c="${i}"] .ct-pins` : `[data-p="${i}"] .ct-pins`, ui.main); if (e && e.dataset.k !== pins(i)) { e.innerHTML = pins(i); e.dataset.k = pins(i); } } jury(); }

  /* phones. A phone always sends everything it has chosen, so a lost message never matters. */
  function act(id, a) {
    if (a.n !== G.step || !G.who.includes(id) || !P(id)) return; const c = C(), s = String(a.say ?? "");
    if (G.phase === "talk" && a.kind === "set") {
      const [pin, lock, fav, more] = s.split(","), v = (G.votes[id] ??= {}), k = JSON.stringify(v), n = pin === "" ? null : +pin; if (n !== null && !R.options(c).includes(n)) return; v.pin = n; v.lock = n !== null && lock === "v" ? "v" : lock === "n" ? "n" : ""; v.fav = okFav(fav) ? fav : "";
      if (more === "t" && !G.extra) { G.extra = true; end += 45000; secs += 45; sfx("split"); } if (JSON.stringify(v) !== k) { sfx("tap"); repin(); K.changed(); wake(); }
    } else if (a.kind === "do" && !G.ans[id]) { const ok = G.phase === "read" ? s === "r" : G.phase === "hunch" ? R.options(c).map(String).includes(s) : G.phase === "accuse" ? !!P(s) && s !== id : false; if (ok) { G.ans[id] = s; sfx("lock"); jury(); K.changed(); } }
  }
  function okFav(f = "") { const m = /^(lab|lie|spy)(\d*)$/.exec(f); return !!m && G.favors > 0 && !G.used[m[1]] && (m[1] === "lab" ? !m[2] : m[1] === "lie" ? !!C().people[m[2]] && m[2] !== "" : !!G.briber && m[2] !== "" && !!G.players[m[2]]); }
  async function ask(phase, wait, ms, least = 1500) {
    Object.assign(G, { phase, who: here(), ans: {}, step: G.step + 1 }); secs = Math.round((ms ?? SECS[phase] * 1000) / 1000); end = Date.now() + secs * 1000; const from = Date.now(); K.changed(); jury(); label(); if (phase !== "read") ui.clock.hidden = false; let was = -1;
    for (;;) { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (phase !== "read" && s && s <= 5) sfx("tick"); } if (Date.now() > end + 1200 || (Date.now() - from > least && G.who.every((id) => !P(id) || G.ans[id]))) break; await wait(150); }
    ui.clock.hidden = true; const out = { ...G.ans }; calm(); return out;
  }
  const calm = () => { Object.assign(G, { phase: "show", who: [], ans: {}, step: G.step + 1 }); K.changed(); jury(); };
  // Somebody different reads aloud every time.
  const reader = () => { G.voice = ((G.voice ?? -1) + 1) % G.players.length; return nm(G.players[G.voice].id); };
  async function favor(f, wait) {
    const c = C(), kind = f.slice(0, 3), i = +f.slice(3); G.favors--; here().forEach((id) => { if (G.votes[id]) G.votes[id].fav = ""; }); const left = end - Date.now();
    if (kind === "lab") { G.used.lab = true; sfx("morning"); K.show(`<div class="banner ct-note"><i>🔬</i><h2>${t("j_labr")}</h2><p>${L(c.lab)}</p></div>`, "intro"); }
    if (kind === "lie") { const lie = !!c.people[i][4]; G.used.lie = { i, lie }; sfx("drum"); K.show(`<div class="banner ct-note">${face(c.people[i][2], "shock")}<h2>…</h2></div>`, "intro"); await wait(2500); sfx(lie ? "nope" : "coin"); K.show(`<div class="banner ct-note ${lie ? "bad" : "good"}">${face(c.people[i][2], lie ? "shock" : "")}<h2>${t(lie ? "j_lied" : "j_truth", { a: esc(pname(c, i)) })}</h2></div>`, "intro"); }
    if (kind === "spy") { const p = G.players[i], bad = p?.id === G.briber; G.used.spy = p?.id ?? "?"; sfx("drum"); await wait(2500); if (p) { sfx(bad ? "horn" : "coin"); K.show(`<div class="banner ct-note ${bad ? "bad" : "good"}"><div class="ct-who" style="--c:${COLORS[p.col]}">${actor(p.av, { mask: false, mood: bad ? "shock" : "" })}</div><h2>${t(bad ? "j_dirty" : "j_clean", { a: nm(p.id) })}</h2></div>`, "intro"); } }
    K.changed(); await wait(kind === "lab" ? R.aloud(L(c.lab)) + 1500 : 3500); K.show(""); end = Date.now() + left; board();
  }
  async function talk(wait) {
    const ev = G.ev?.[0] === G.rd ? EVENTS[G.ev[1]] : null, line = () => t(G.rd === R.LAST ? "j_final3" : "j_talk"), prompt = () => (ev ? `${ev[0]} ${L(ev[2])}` : line());
    if (ev) { sfx("horn"); K.show(`<div class="banner ct-note"><i>${ev[0]}</i><h2>${L(ev[1])}</h2><p>${L(ev[2])}</p></div>`, "intro"); if (ev[0] === "⭐" && !G.used.gift) { G.used.gift = true; G.favors = Math.min(R.FAVORS, G.favors + 1); } await wait(4800); K.show(""); }
    const last = G.rd === R.LAST, c = C(); here().forEach((id) => { G.votes[id] = { pin: G.votes[id]?.pin ?? null, lock: "", fav: "" }; }); G.extra = false; Object.assign(G, { phase: "talk", who: here(), ans: {}, step: G.step + 1 }); secs = SECS[last ? "last" : "talk"] + (ev?.[3] ?? 0); end = Date.now() + secs * 1000; board(); jury(); label(); K.changed(); ui.clock.hidden = false; say(prompt()); let was = -1, result = null, hint = "";
    for (;;) {
      const ids = here(), left = Math.ceil((end - Date.now()) / 1000), s = Math.max(0, left); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 10); if (s && s <= 5) sfx("tick"); }
      result = R.agreed(G.votes, ids, R.needed(ids.length, !!G.briber)); if (result !== null) break; if (R.settled(G.votes, ids) || left < -1) break;
      const want = {}; for (const id of ids) { const f = G.votes[id]?.fav; if (f) (want[f] ??= []).push(id); } const top = Object.entries(want).sort((a, b) => b[1].length - a[1].length)[0];
      if (top && okFav(top[0]) && top[1].length >= R.seconded(ids.length)) { await favor(top[0], wait); hint = ""; say(prompt()); }
      else { const h = top ? t("j_ask", { x: t("j_" + top[0].slice(0, 3)) + (top[0].slice(0, 3) === "lie" ? ": " + esc(pname(c, +top[0].slice(3))) : top[0].slice(0, 3) === "spy" ? ": " + esc(G.players[+top[0].slice(3)]?.name ?? "") : ""), n: top[1].length, m: R.seconded(ids.length) }) : ""; if (h !== hint) { hint = h; say(h || prompt()); } }
      await wait(120);
    }
    ui.clock.hidden = true; if (last && result === null) result = R.majority(G.votes, here()); calm(); return result;
  }

  /* the case. Saved at every step, so a reload only repeats the current round. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("court"); jury(); label();
    for (;;) {
      if (G.at === "new") {
        if (G.round >= G.cases) return podium(); const seen = [...(saved.get("gpCourt") ?? []), ...(G.seen ?? [])].filter((x) => byId(x)); G.cs = R.nextCase(G.level, seen); G.seen = [...(G.seen ?? []), G.cs]; saved.set("gpCourt", [...seen.filter((x) => x !== G.cs), G.cs].slice(-90));
        Object.assign(G, { round: G.round + 1, rd: 1, shown: 0, votes: {}, hunch: {}, accuse: {}, used: {}, hands: R.deal(here()), briber: R.bribery(G.level, G.players.length) ? nextBriber() : null, verdict: undefined, ev: R.surprise(G.ev?.[1]), at: "facts" }); K.changed();
      }
      const c = C();
      if (G.at === "facts") {
        G.rd = 1; label(); say(""); main(judge()); sfx("horn"); K.show(`<div class="banner ct-ban"><small>${t("j_case", { a: G.round, b: G.cases })} · ${t("j_lv", { n: G.level })}: ${t("j_lv" + G.level)}</small><i>${c.ic}</i><h2>${L(c.ti)}</h2></div>`, "intro"); await wait(3600); K.show(""); say(t("j_rise")); bang(); await wait(1500);
        main(`${judge()}<div class="ct-charge"><h2>${c.ic} ${L(c.ti)}</h2><p>${L(c.ch)}</p></div>`, "charge"); say(t("j_read", { a: reader() })); await ask("read", wait, R.aloud(L(c.ch)) + 9000, 4000);
        main(`<div class="ct-people n${c.people.length} big"></div>`, "facts"); say(t("j_people")); const box = $(".ct-people", ui.main);
        for (let i = 0; i < c.people.length; i++) { box.insertAdjacentHTML("beforeend", person(c, i, "new")); sfx("tap"); await wait(Math.max(2600, R.aloud(L(c.people[i][3])) * 0.8)); }
        say(t("j_hunch")); G.hunch = Object.fromEntries(Object.entries(await ask("hunch", wait)).map(([k, v]) => [k, +v]));
        if (G.briber) { sfx("curse"); K.show(`<div class="banner ct-note bad"><i>✉️</i><h2>${t("j_env")}</h2><p>${t("j_env2")}</p></div>`, "intro"); await wait(6500); K.show(""); } G.at = "round"; G.rd = 2; K.changed();
      }
      while (G.at === "round") {
        label(); if (G.rd < R.LAST) { G.shown = G.rd; main(`${judge()}${exhibit(c, G.rd, "big")}`, "exhibit"); bang(); say(t("j_read", { a: reader() })); const words = c.ex[G.rd - 2][3].map(L).join(" "); await ask("read", wait, R.aloud(words) + 9000, 3000); sfx("turn"); say(t("j_newclue")); await wait(1200); }
        else { sfx("drum"); K.show(`<div class="banner ct-note"><i>🗂️</i><h2>${t("j_final")}</h2><p>${t("j_final2")}</p></div>`, "intro"); await wait(4200); K.show(""); }
        const v = await talk(wait); if (v !== null || G.rd === R.LAST) { G.verdict = v; G.at = "verdict"; } else { G.rd++; sfx("nope"); } K.changed();
      }
      if (G.at === "verdict") {
        say(t("j_verdict")); main(judge(), "end"); bang(); await wait(1900); const v = G.verdict ?? null; main(`${judge()}<div class="ct-say"><small>${t(v === null ? "j_hung" : "j_says")}</small>${v === null ? "" : `${c.trial ? "" : face(c.people[v][2], "shock")}<h2>${esc(choice(c, v))}</h2>`}</div>`, "end"); sfx("boom"); await wait(3200);
        if (G.briber && P(G.briber)) { say(t("j_accuse2")); K.show(`<div class="banner ct-note"><i>✉️</i><h2>${t("j_accuse")}</h2></div>`, "intro"); G.accuse = await ask("accuse", wait); K.show(""); }
        const r = R.points(c, { ids: here(), votes: G.votes, hunch: G.hunch, verdict: v, round: G.rd, briber: P(G.briber) ? G.briber : null, accuse: G.accuse }), win = R.reward(r.right, G.rd), who = c.trial ? 0 : c.ans, truth = c.trial ? t(c.ans ? "j_wasn" : "j_wasg", { a: esc(pname(c, 0)) }) : t("j_was", { a: esc(pname(c, c.ans)) });
        say(t("j_truthis")); sfx("drum"); main(judge("shock"), "end"); await wait(2700); app.classList.add(r.right ? "ct-win" : "ct-lose"); sfx(r.right ? "win" : "crash"); say("");
        main(`<div class="ct-truth"><div class="ct-stamp">${t(r.right ? "j_right" : "j_wrong")}</div>${face(c.people[who][2], c.trial && c.ans ? "" : "evil")}<div><h2>${truth}</h2><p>${L(c.why)}</p></div></div>`, "truth"); if (r.right) confetti(); await wait(1500); say(t("j_read", { a: reader() })); await ask("read", wait, R.aloud(L(c.why)) + 9000, 4000);
        if (G.briber && P(G.briber)) { const b = P(G.briber); say(""); sfx(r.caught ? "coin" : "curse"); K.show(`<div class="banner ct-note ${r.caught ? "good" : "bad"}"><div class="ct-who" style="--c:${COLORS[b.col]}">${actor(b.av, { mask: false, mood: r.caught ? "sad" : "evil" })}</div><h2>${t("j_briber", { a: nm(b.id) })}</h2><p>${t(r.caught ? "j_caught" : "j_free")}</p></div>`, "intro"); await wait(4800); K.show(""); }
        const was = G.level, hunch = here().filter((id) => G.hunch[id] === c.ans); for (const id of here()) P(id).pts += r.p[id] ?? 0; if (r.right) { G.solved++; G.level = Math.min(R.TOP, G.level + 1); } G.favors = Math.min(R.FAVORS, G.favors + win); G.at = "new"; G.hands = null; K.changed(); app.classList.remove("ct-win", "ct-lose"); ui.fx.innerHTML = ""; say("");
        const max = Math.max(1, ...G.players.map((p) => p.pts)); K.show(`<div class="board ct-board"><h2>${r.right ? (was === R.TOP ? t("j_top") : t("j_up", { n: G.level })) : t("j_stay")}</h2><div class="ct-ladder">${[1, 2, 3, 4, 5].map((n) => `<span class="${n < G.level ? "past" : n === G.level ? "now5" : ""}"><b>${n}</b>${t("j_lv" + n)}</span>`).join("")}</div><p class="ct-got">${r.right ? "⚖️ " + t("j_early", { n: G.rd }) : ""}${win ? ` · ⭐ ${t("j_won", { n: win })}` : ""}${hunch.length ? ` · 💡 ${t("j_hunchok", { a: names(hunch) })}` : ""}</p>${[...G.players].sort((a, b) => b.pts - a.pts).map((p, i) => `<div class="row" style="--c:${COLORS[p.col]};--i:${i}"><em>${i + 1}</em><span>${esc(p.av)} ${esc(p.name)}</span><i><u style="width:${(p.pts / max) * 100}%"></u></i><b>${p.pts}</b><small>${r.p[p.id] ? "+" + r.p[p.id] : ""}</small></div>`).join("")}</div>`, "stand"); sfx("split"); await wait(8000); K.show("");
      }
    }
  });
  function nextBriber() { const ids = here(), fresh = ids.filter((id) => !(G.paid ?? []).includes(id)), id = shuffle(fresh.length ? fresh : ids)[0]; G.paid = fresh.length ? [...(G.paid ?? []), id] : [id]; return id; }
  const confetti = () => { for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2}s;background:${COLORS[i % 8]}"></i>`); };
  function podium() {
    const r = [...G.players].sort((a, b) => b.pts - a.pts), win = r.filter((p) => p.pts === r[0].pts).map((p) => p.id), pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length; G.phase = "podium"; G.who = []; G.step++; G.hands = null; K.crown(win); K.changed(); snd.playMusic(false); sfx("win"); say(""); label(); main(""); ui.jury.innerHTML = "";
    K.show(`<h2>⚖️ ${t("j_end", { a: G.solved, b: G.cases })}<br><small>${t(win.length > 1 ? "j_bests" : "j_best", { a: names(win) })}</small></h2><div class="pod">${[r[1], r[0], r[2]].map((p, i) => (p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}">${actor(p.av, { mask: false, mood: i === 1 ? "talk" : "" })}<div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>${t("j_pts", { n: p.pts })}</span></div></div>` : "")).join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${p.pts})`).join(" &nbsp; ")}</p>` : ""}<p class="rest">${t("j_next", { n: G.level })}</p><div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium"); confetti(); $("[data-again]", app).onclick = () => K.start(); $("[data-lob]", app).onclick = K.toLobby;
  }
  frame(); if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
