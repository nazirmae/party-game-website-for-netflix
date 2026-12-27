import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { FACTS } from "./tale-words.js"; import { WORDS, FRIEND, PHOTO, STORY, QUICK } from "./tale-more.js"; import { cards, score, order, isTruth, same, plan, FUNNY } from "./tale-rules.js"; import { puppet, photo } from "./tale-art.js";
const { sfx } = snd, WRITE = 60, VOTE = 30, SNAP = 12, GRACE = 3000, ASK = 3, MAXNOSE = 9;
const POOL = { fact: (l) => FACTS[l], word: (l) => WORDS[l], friend: (l) => FRIEND[l], photo: (l) => PHOTO[l], story: (l) => STORY[l], quick: () => QUICK };

export function runTale(app, room) {
  const K = createKit(app, room, {
    app: "tale", min: 3, how: ["th1", "th2", "th3", "th4"], option: { key: "rounds", label: "b_rounds", values: [4, 7, 10] },
    fresh: { rounds: 7, at: "new", kinds: [], kind: "fact", q: null, who: "", ans: {}, votes: {}, list: [], quiz: [], step: 0 }, player: { pts: 0, delta: 0, fooled: 0, sharp: 0, star: 0 },
    fast: () => ["write", "vote", "quick"].includes(G.phase), frame, state, act, begin,
  });
  const { G, P, nm } = K; let end = 0, deny = {}; const ui = {}, last = () => G.round === G.rounds, nose = (p) => Math.min(MAXNOSE, p.fooled), col = (p) => COLORS[p.col];
  const who = () => P(G.who), funny = () => FUNNY.includes(G.kind), voters = () => G.players.filter((p) => p.id !== G.who), ask = () => (G.kind === "friend" ? G.q.q.replace("{a}", who()?.name ?? "") : G.kind === "word" ? t("tq_word", { a: G.q.q }) : G.q?.q ?? "");
  const now = () => (G.phase === "quick" ? QUICK[G.quiz[G.step]] : null);
  function state() {
    const live = ["write", "vote", "quick"].includes(G.phase);
    return { kind: G.kind, step2: G.step, who: G.who, whoName: who()?.name ?? "", prompt: G.phase === "quick" ? now()[getLang()] : live ? ask() : "", pic: live && G.kind === "photo" ? G.q.pic : null, left: Math.max(0, end - Date.now()), ms: (G.phase === "quick" ? SNAP : G.phase === "vote" ? VOTE : WRITE) * 1000, deny, done: Object.keys(G.phase === "write" ? G.ans : G.votes),
      opts: G.phase === "vote" ? G.list.map((c) => c.text) : [], own: G.phase === "vote" ? Object.fromEntries(G.list.flatMap((c, i) => c.by.map((id) => [id, i]))) : {},
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, delta: p.delta, n: nose(p), place: 1 + G.players.filter((q) => q.pts > p.pts).length })) };
  }
  function begin() {
    G.players.forEach((p) => Object.assign(p, { pts: 0, delta: 0, fooled: 0, sharp: 0, star: 0 })); const mem = saved.get("gpTale") ?? {}, p = plan(G.rounds, mem.left ?? []); saved.set("gpTale", { ...mem, left: p.left });
    Object.assign(G, { round: 0, at: "new", kinds: p.kinds, ans: {}, votes: {}, list: [], who: "" }); show();
  }
  // Nothing comes back, not even another night, until everything of its kind has been seen.
  function draw(kind, n = 1) {
    const l = getLang(), all = POOL[kind](l), slot = kind === "word" ? "word-" + l : kind, mem = saved.get("gpTale") ?? {}, seen = new Set(mem[slot] ?? []); let left = all.filter((q) => !seen.has(q.id)); if (left.length < n) { seen.clear(); left = all; }
    const got = shuffle(left).slice(0, n); got.forEach((q) => seen.add(q.id)); saved.set("gpTale", { ...mem, [slot]: [...seen] }); return got;
  }

  /* drawing */
  function frame() {
    app.className = "stage tale"; app.innerHTML = `<div class="curtain"><i class="tt-beam"></i><i class="tt-drape"></i><i class="tt-drape r"></i><i class="tt-val"></i></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><h2 class="fact"></h2><div class="tcards"></div><div class="heads"></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "clock", "fact", "tcards", "heads", "fx"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, head = (id) => $$(".head", ui.heads).find((h) => h.dataset.id === id);
  function fact(fill) {
    const q = ask(), hole = q.includes("___"), [a, b] = q.split("___"); ui.fact.className = `fact ${q.length > 62 ? "long" : ""} ${G.kind === "photo" ? "gone" : ""}`;
    ui.fact.innerHTML = G.kind === "photo" ? "" : `<span>${esc(a)}${hole ? `<b class="${fill ? "full" : ""}">${fill ? esc(fill) : "&nbsp;"}</b>${esc(b)}` : ""}</span>`;
  }
  function heads() {
    const d = G.phase === "write" ? G.ans : ["vote", "quick"].includes(G.phase) ? G.votes : {}; ui.heads.className = "heads n" + G.players.length;
    ui.heads.innerHTML = G.players.map((p) => `<div class="head ${p.id in d ? "in" : ""} ${p.id === G.who && G.kind === "friend" ? "tt-star" : ""}" data-id="${esc(p.id)}" style="--c:${col(p)};--n:${nose(p)}"><div class="tt-body">${puppet(col(p), p.col)}<i class="mark">✔</i></div><div class="plate"><span>${esc(p.name)}</span><b>${p.pts}</b></div></div>`).join("");
  }
  const pic = () => (G.kind === "photo" ? `<div class="tt-frame">${photo(G.q.pic)}</div>` : "");
  const drawCards = () => { ui.tcards.className = `tcards c${G.list.length} ${G.kind === "photo" ? "beside" : ""} ${G.kind === "fact" ? "" : "wordy"}`; ui.tcards.innerHTML = `${pic()}<div class="tt-set">${G.list.map((c, i) => `<div class="tcard" style="--i:${i}"><b>${esc(c.text)}</b><span class="fell"></span><em></em></div>`).join("")}</div>`; };

  /* what phones do */
  function act(id, a) {
    if (a.kind === "lie" && G.phase === "write" && !(id in G.ans) && a.say) {
      if (["fact", "word"].includes(G.kind) && isTruth(a.say, G.q)) { if (deny[id] !== a.k) { deny[id] = a.k; K.changed(); } return; }
      G.ans[id] = a.say.slice(0, 40); head(id)?.classList.add("in"); sfx("lock"); return K.changed();
    }
    if (a.kind === "vote" && G.phase === "vote" && !(id in G.votes) && !(G.kind === "friend" && id === G.who) && G.list[a.n] && !G.list[a.n].by.includes(id)) { G.votes[id] = a.n; head(id)?.classList.add("in"); sfx("lock"); K.changed(); }
    if (a.kind === "snap" && G.phase === "quick" && a.k === G.step + 1 && !(id in G.votes)) { G.votes[id] = a.n ? 1 : 0; head(id)?.classList.add("in"); sfx("tap"); K.changed(); }
  }
  async function clock(wait, sec, until, each) {
    end = Date.now() + sec * 1000; K.changed(); let was = -1; ui.clock.hidden = false;
    while (Date.now() < end + GRACE && !until()) { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s && s <= 5) sfx("tick"); } each(); await wait(200); }
    ui.clock.hidden = true;
  }
  const bots = (soon) => G.players.filter((p) => p.bot).map((p) => ({ id: p.id, at: Date.now() + 1500 + Math.random() * soon })), all = (d, l = G.players) => l.every((p) => p.id in d);
  function pay(pts) { G.players.forEach((p) => { p.delta = pts[p.id] ?? 0; p.pts += p.delta; }); }
  function pops() { for (const p of G.players) if (p.delta) { const h = head(p.id); h.classList.add("up"); h.insertAdjacentHTML("beforeend", `<b class="pop">+${p.delta}</b>`); } sfx("coin"); }

  /* the show. G.at says where to pick up again if the big screen reloads. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("tale");
    for (;;) {
      if (G.at === "new") {
        if (G.round >= G.rounds) return podium();
        G.round++; G.kind = G.kinds[G.round - 1] ?? "fact"; G.step = 0; setup(); G.at = "intro";
      }
      ui.isl.textContent = last() ? t("b_last") : t("b_round", { a: G.round, b: G.rounds });
      if (G.at === "intro") {
        G.phase = "intro"; ui.fact.innerHTML = ui.tcards.innerHTML = ""; say(""); heads(); K.changed(); sfx("horn"); const a = who() ? nm(G.who) : "";
        K.show(`<div class="banner tt-b-${G.kind}"><small>${last() ? t("t_lastkind") : ui.isl.textContent}</small><h2>${t("tk_" + G.kind, { a })}</h2><p>${t("td_" + G.kind, { a })}</p></div>`, "intro"); await wait(3900); K.show(""); G.at = G.kind === "quick" ? "quick" : "write";
      }
      if (G.at === "quick") { await quick(wait); G.at = "new"; continue; }
      if (G.at === "write") {
        G.phase = "write"; deny = {}; heads(); fact(); ui.tcards.className = "tcards"; ui.tcards.innerHTML = `${G.kind === "photo" ? `<div class="tt-frame wide">${photo(G.q.pic)}</div>` : ""}<p class="hush">${t("tw_" + G.kind, { a: who() ? nm(G.who) : "" })}</p>`; say(""); const b = bots(9000), d = shuffle(G.q.d);
        await clock(wait, WRITE, () => all(G.ans), () => { for (const x of b) if (!(x.id in G.ans) && Date.now() > x.at) { const lie = d.pop(); if (lie) act(x.id, { kind: "lie", say: lie }); else x.at = Infinity; } if (b.length && G.players.every((p) => p.id in G.ans || (p.bot && !d.length))) end = 0; });
        if (G.kind === "friend" && !G.ans[G.who]) { say(t("t_noans", { a: nm(G.who) })); sfx("nope"); await wait(2600); G.kind = "fact"; setup(); G.at = "intro"; continue; }
        G.mind = []; let lies = { ...G.ans }, q = G.q;
        if (G.kind === "friend") { const truth = G.ans[G.who]; q = { ...G.q, a: truth }; delete lies[G.who]; for (const id in lies) if (same(lies[id], truth)) { G.mind.push(id); delete lies[id]; } }
        G.list = cards(q, lies); G.at = "vote";
      }
      if (G.at === "vote") {
        G.phase = "vote"; heads(); fact(); drawCards(); say(t(funny() ? "t_vote_fun" : G.kind === "friend" ? "t_vote_me" : "t_vote", { a: who() ? nm(G.who) : "" })); sfx("horn"); const b = bots(8000).filter((x) => x.id !== G.who || G.kind !== "friend"), l = G.kind === "friend" ? voters() : G.players;
        await clock(wait, VOTE, () => all(G.votes, l), () => { for (const x of b) if (!(x.id in G.votes) && Date.now() > x.at) act(x.id, { kind: "vote", n: shuffle(G.list.map((_, i) => i).filter((i) => !G.list[i].by.includes(x.id)))[0] }); });
        G.at = "reveal";
      }
      if (G.at === "reveal") { await reveal(wait); G.at = "new"; }
    }
  });
  function setup() {
    G.ans = {}; G.votes = {}; G.list = []; G.mind = []; G.who = ""; G.players.forEach((p) => (p.delta = 0));
    if (G.kind === "quick") { G.quiz = draw("quick", ASK).map((q) => q.id); G.q = null; return; }
    G.q = draw(G.kind)[0];
    if (G.kind === "friend") { const real = G.players.filter((p) => !p.bot), l = real.length ? real : G.players, few = Math.min(...l.map((p) => p.star)), p = shuffle(l.filter((x) => x.star === few))[0]; p.star++; G.who = p.id; }
  }
  async function quick(wait) {
    for (; G.step < ASK; G.step++) {
      G.phase = "quick"; G.votes = {}; heads(); say(""); const q = now(); ui.fact.innerHTML = ""; ui.tcards.className = "tcards"; ui.tcards.innerHTML = `<div class="tt-claim"><small>${G.step + 1}/${ASK}</small><b>${esc(q[getLang()])}</b><em class="tt-stamp"></em></div><div class="tt-two"><span class="yes">${t("t_real")}<i class="fell"></i></span><span class="no">${t("t_tale")}<i class="fell"></i></span></div>`; sfx("horn"); const b = bots(6000);
      await clock(wait, SNAP, () => all(G.votes), () => { for (const x of b) if (!(x.id in G.votes) && Date.now() > x.at) act(x.id, { kind: "snap", k: G.step + 1, n: Math.random() < 0.5 ? 1 : 0 }); });
      G.phase = "reveal"; K.changed(); for (const p of G.players) if (p.id in G.votes) $(G.votes[p.id] ? ".yes .fell" : ".no .fell", app).insertAdjacentHTML("beforeend", `<i style="--c:${col(p)}">${esc(p.av)}</i>`); await wait(900);
      const s = $(".tt-stamp", app), won = G.players.filter((p) => G.votes[p.id] === (q.ok ? 1 : 0)); s.textContent = t(q.ok ? "t_real" : "t_tale"); s.classList.add(q.ok ? "ok" : "ko"); $(q.ok ? ".no" : ".yes", app).classList.add("dud"); sfx(q.ok ? "win" : "nope");
      say(`${t(q.ok ? "t_wastrue" : "t_wastale")} ${esc(q.fix[getLang()])}`); pay(Object.fromEntries(won.map((p) => [p.id, last() ? 2 : 1]))); won.forEach((p) => p.sharp++); heads(); pops(); const keep = G.step; G.step++; K.changed(); G.step = keep; await wait(q.fix[getLang()] ? 4200 : 3000);
    }
    G.phase = "score"; heads(); K.changed(); await wait(900);
  }
  async function reveal(wait) {
    G.phase = "reveal"; heads(); fact(); drawCards(); say(""); K.changed(); const fun = funny(), el = $$(".tcard", ui.tcards), { pts, fooled } = score(G.list, G.votes, last(), fun), fell = (i) => G.players.filter((p) => G.votes[p.id] === i);
    el.forEach((e, i) => { if (!fell(i).length && !G.list[i].real) e.classList.add("dud"); }); await wait(900); const seq = order(G.list, G.votes);
    for (const i of seq) {
      const c = G.list[i], e = el[i], f = fell(i), by = c.by.filter(P); e.classList.add("lit"); sfx("fuse"); await wait(450);
      for (const p of f) { $(".fell", e).insertAdjacentHTML("beforeend", `<i style="--c:${col(p)}">${esc(p.av)}</i>`); sfx("tap"); await wait(320); } await wait(900);
      if (c.real) { e.classList.add("real"); $("em", e).textContent = t(G.kind === "friend" ? "t_said" : "t_true", { a: who()?.name ?? "" }); if (G.kind === "fact") fact(c.text); sfx("win"); say(f.length ? t(f.length > 1 ? "t_got_many" : "t_got", { a: K.names(f.map((p) => p.id)) }) : t("t_nobody")); await wait(3300); }
      else if (fun) { const top = i === seq.at(-1); e.classList.add(top ? "real" : "liked"); sfx(top ? "win" : "coin"); $("em", e).textContent = by.length ? by.map((id) => P(id).name).join(" + ") : t("t_house_fun"); say(`${top ? t("t_best") + " " : ""}${f.length === 1 ? t("t_votes_1") : t("t_votes_n", { n: f.length })}`); await wait(top ? 3200 : 2300); }
      else {
        e.classList.add("lie"); sfx("nope"); $("em", e).textContent = by.length ? t("t_by", { a: by.map((id) => P(id).name).join(" + ") }) : t("t_house");
        say(by.length ? t("t_fool", { a: K.names(by), n: f.length }) : t("t_house_d")); for (const id of by) { const h = head(id); h.style.setProperty("--n", Math.min(MAXNOSE, P(id).fooled + (fooled[id] ?? 0))); h.classList.add("up"); } await wait(2500);
      }
      e.classList.remove("lit");
    }
    if (G.mind?.length) { for (const id of G.mind) pts[id] = (pts[id] ?? 0) + 2 * (last() ? 2 : 1); say(t("t_mind", { a: K.names(G.mind) })); sfx("coin"); await wait(2600); }
    const was = Object.fromEntries(G.players.map((p) => [p.id, nose(p)])); pay(pts); G.players.forEach((p) => { if (!fun) p.fooled += fooled[p.id] ?? 0; if (G.list[G.votes[p.id]]?.real) p.sharp++; }); G.phase = "score"; G.at = "new"; heads(); K.changed(); pops(); await wait(1900);
    // The best liar of the round gets a close-up while the nose grows.
    const best = fun ? null : [...G.players].filter((p) => fooled[p.id] && nose(p) > was[p.id]).sort((a, b) => fooled[b.id] - fooled[a.id])[0];
    if (best) { const n = fooled[best.id]; K.show(`<div class="tt-close" style="--c:${col(best)};--n:${was[best.id]}">${puppet(col(best), best.col)}<h2>${t("t_grow", { a: nm(best.id) })}</h2><p>${t(n > 1 ? "t_grow_n" : "t_grow_1", { n })}</p></div>`, "tt-zoom"); await wait(700); $(".tt-close", app).style.setProperty("--n", nose(best)); sfx("horn"); await wait(2500); K.show(""); }
  }
  function podium() {
    const r = [...G.players].sort((a, b) => b.pts - a.pts), top = r.filter((p) => p.pts === r[0].pts), pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length, most = (k) => { const m = Math.max(...r.map((p) => p[k])); return m ? { n: m, a: K.names(r.filter((p) => p[k] === m).map((p) => p.id)) } : null; }, liar = most("fooled"), eye = most("sharp");
    G.phase = "podium"; G.at = "new"; K.crown(top.map((p) => p.id)); frame(); K.changed(); snd.playMusic(false); sfx("win");
    K.show(`<h2>${t(top.length > 1 ? "t_tie" : "t_win", { a: K.names(top.map((p) => p.id)) })}</h2>${liar ? `<p class="twins">🤥 ${t("t_liar", liar)}</p>` : ""}${eye ? `<p class="twins">🔎 ${t("t_eye", eye)}</p>` : ""}<div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${col(p)};--n:${nose(p)}">${puppet(col(p), p.col)}<div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>${t("wins", { n: p.pts })}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${p.pts})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % 8]}"></i>`);
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame(); if (!G.kinds?.length && !["lobby", "podium"].includes(G.phase)) G.phase = "lobby"; // a night saved by the old version
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
