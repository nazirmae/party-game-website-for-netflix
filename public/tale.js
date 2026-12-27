import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { FACTS } from "./tale-words.js"; import { cards, score, order, isTruth } from "./tale-rules.js";
const { sfx } = snd, WRITE = 60, VOTE = 30, GRACE = 3000;

export function runTale(app, room) {
  const K = createKit(app, room, {
    app: "tale", min: 3, how: ["th1", "th2", "th3", "th4"], option: { key: "rounds", label: "b_rounds", values: [4, 7, 10] },
    fresh: { rounds: 7, at: "new", q: null, ans: {}, votes: {}, list: [], seen: [] }, player: { pts: 0, delta: 0, fooled: 0, sharp: 0 },
    fast: () => K.G.phase === "write", frame, state, act, begin,
  });
  const { G, P, nm } = K; let end = 0, deny = {}; const ui = {}, last = () => G.round === G.rounds, nose = (p) => Math.min(7, p.fooled);
  function state() {
    return { prompt: ["write", "vote"].includes(G.phase) ? G.q.q : "", left: Math.max(0, end - Date.now()), ms: (G.phase === "vote" ? VOTE : WRITE) * 1000, deny, done: Object.keys(G.phase === "vote" ? G.votes : G.ans),
      opts: G.phase === "vote" ? G.list.map((c) => c.text) : [], own: G.phase === "vote" ? Object.fromEntries(G.list.flatMap((c, i) => c.by.map((id) => [id, i]))) : {},
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, delta: p.delta, place: 1 + G.players.filter((q) => q.pts > p.pts).length })) };
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { pts: 0, delta: 0, fooled: 0, sharp: 0 })); Object.assign(G, { round: 0, at: "new", ans: {}, votes: {}, list: [] }); show(); }

  /* drawing */
  function frame() {
    app.className = "stage tale"; app.innerHTML = `<div class="curtain"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><h2 class="fact"></h2><div class="tcards"></div><div class="heads"></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "clock", "fact", "tcards", "heads", "fx"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, head = (id) => $$(".head", ui.heads).find((h) => h.dataset.id === id);
  const fact = (fill) => { const [a, b] = G.q.q.split("___"); ui.fact.classList.toggle("long", G.q.q.length > 62); ui.fact.innerHTML = `<span>${esc(a)}<b class="${fill ? "full" : ""}">${fill ? esc(fill) : "&nbsp;"}</b>${esc(b)}</span>`; };
  function heads() { const d = G.phase === "write" ? G.ans : G.phase === "vote" ? G.votes : {}; ui.heads.className = "heads n" + G.players.length; ui.heads.innerHTML = G.players.map((p) => `<div class="head ${p.id in d ? "in" : ""}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--n:${nose(p)}"><div class="face">${esc(p.av)}<i class="nose"></i><i class="mark">✔</i></div><div class="plate"><span>${esc(p.name)}</span><b>${p.pts}</b></div></div>`).join(""); }
  const drawCards = () => { ui.tcards.className = `tcards c${G.list.length}`; ui.tcards.innerHTML = G.list.map((c, i) => `<div class="tcard" style="--i:${i}"><b>${esc(c.text)}</b><span class="fell"></span><em></em></div>`).join(""); };

  /* what phones do */
  function act(id, a) {
    if (a.kind === "lie" && G.phase === "write" && !(id in G.ans) && a.say) {
      if (isTruth(a.say, G.q)) { if (deny[id] !== a.k) { deny[id] = a.k; K.changed(); } return; }
      G.ans[id] = a.say.slice(0, 26); head(id)?.classList.add("in"); sfx("lock"); return K.changed();
    }
    if (a.kind === "vote" && G.phase === "vote" && !(id in G.votes) && G.list[a.n] && !G.list[a.n].by.includes(id)) { G.votes[id] = a.n; head(id)?.classList.add("in"); sfx("lock"); K.changed(); }
  }
  async function clock(wait, sec, until, each) {
    end = Date.now() + sec * 1000; K.changed(); let was = -1; ui.clock.hidden = false;
    while (Date.now() < end + GRACE && !until()) { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s && s <= 5) sfx("tick"); } each(); await wait(200); }
    ui.clock.hidden = true;
  }
  const bots = (soon) => G.players.filter((p) => p.bot).map((p) => ({ id: p.id, at: Date.now() + 2000 + Math.random() * soon })), all = (d) => G.players.every((p) => p.id in d);

  /* the show. G.at says where to pick up again if the big screen reloads. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("tale");
    for (;;) {
      if (G.at === "new") {
        if (G.round >= G.rounds) return podium();
        const pool = FACTS[getLang()]; let bag = pool.filter((f) => !G.seen.includes(f.id)); if (!bag.length) { G.seen = []; bag = pool; }
        G.round++; G.q = shuffle(bag)[0]; G.seen.push(G.q.id); G.ans = {}; G.votes = {}; G.list = []; G.players.forEach((p) => (p.delta = 0)); G.at = "intro";
      }
      ui.isl.textContent = last() ? t("b_last") : t("b_round", { a: G.round, b: G.rounds });
      if (G.at === "intro") {
        G.phase = "intro"; ui.fact.innerHTML = ui.tcards.innerHTML = ""; say(""); heads(); K.changed(); sfx("horn");
        if (G.round === 1 || last()) { K.show(`<div class="banner ${last() ? "double" : ""}"><small>${ui.isl.textContent}</small><h2>${t(last() ? "t_double" : "t_first")}</h2><p>${t(last() ? "t_double_d" : "t_first_d")}</p></div>`, "intro"); await wait(3600); K.show(""); }
        G.at = "write";
      }
      if (G.at === "write") {
        G.phase = "write"; deny = {}; heads(); fact(); ui.tcards.innerHTML = `<p class="hush">${t("t_write")}</p>`; say(""); const b = bots(9000), d = shuffle(G.q.d);
        await clock(wait, WRITE, () => all(G.ans), () => { for (const x of b) if (!(x.id in G.ans) && Date.now() > x.at) { const lie = d.pop(); if (lie) act(x.id, { kind: "lie", say: lie }); else x.at = Infinity; } if (b.length && G.players.every((p) => p.id in G.ans || (p.bot && !d.length))) end = 0; });
        G.list = cards(G.q, G.ans); G.at = "vote";
      }
      if (G.at === "vote") {
        G.phase = "vote"; heads(); fact(); drawCards(); say(t("t_vote")); sfx("horn"); const b = bots(8000);
        await clock(wait, VOTE, () => all(G.votes), () => { for (const x of b) if (!(x.id in G.votes) && Date.now() > x.at) act(x.id, { kind: "vote", n: shuffle(G.list.map((_, i) => i).filter((i) => !G.list[i].by.includes(x.id)))[0] }); });
        G.at = "reveal";
      }
      if (G.at === "reveal") {
        G.phase = "reveal"; heads(); fact(); drawCards(); say(""); K.changed(); const el = $$(".tcard", ui.tcards), { pts, fooled } = score(G.list, G.votes, last()), who = (i) => G.players.filter((p) => G.votes[p.id] === i);
        el.forEach((e, i) => { if (!who(i).length && !G.list[i].real) e.classList.add("dud"); }); await wait(900);
        for (const i of order(G.list, G.votes)) {
          const c = G.list[i], e = el[i], fell = who(i); e.classList.add("lit"); sfx("fuse"); await wait(500);
          for (const p of fell) { $(".fell", e).insertAdjacentHTML("beforeend", `<i style="--c:${COLORS[p.col]}">${esc(p.av)}</i>`); sfx("tap"); await wait(350); } await wait(c.real ? 900 : 1100);
          if (c.real) { e.classList.add("real"); $("em", e).textContent = t("t_true"); fact(c.text); sfx("win"); say(fell.length ? t(fell.length > 1 ? "t_got_many" : "t_got", { a: K.names(fell.map((p) => p.id)) }) : t("t_nobody")); await wait(3400); }
          else {
            e.classList.add("lie"); sfx("nope"); const by = c.by.filter(P); $("em", e).textContent = by.length ? t("t_by", { a: by.map((id) => P(id).name).join(" + ") }) : t("t_house");
            say(by.length ? t("t_fool", { a: K.names(by), n: fell.length }) : t("t_house_d")); for (const id of by) { const h = head(id); h.style.setProperty("--n", Math.min(7, P(id).fooled + (fooled[id] ?? 0))); h.classList.add("up"); } await wait(2600);
          }
          e.classList.remove("lit");
        }
        G.players.forEach((p) => { p.delta = pts[p.id] ?? 0; p.pts += p.delta; p.fooled += fooled[p.id] ?? 0; if (G.list[G.votes[p.id]]?.real) p.sharp++; }); G.phase = "score"; G.at = "new"; heads(); K.changed();
        for (const p of G.players) if (p.delta) { const h = head(p.id); h.classList.add("up"); h.insertAdjacentHTML("beforeend", `<b class="pop">+${p.delta}</b>`); } sfx("coin"); await wait(2600);
      }
    }
  });
  function podium() {
    const r = [...G.players].sort((a, b) => b.pts - a.pts), top = r.filter((p) => p.pts === r[0].pts), pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length, most = (k) => { const m = Math.max(...r.map((p) => p[k])); return m ? { n: m, a: K.names(r.filter((p) => p[k] === m).map((p) => p.id)) } : null; }, liar = most("fooled"), eye = most("sharp");
    G.phase = "podium"; G.at = "new"; K.crown(top.map((p) => p.id)); frame(); K.changed(); snd.playMusic(false); sfx("win");
    K.show(`<h2>${t(top.length > 1 ? "t_tie" : "t_win", { a: K.names(top.map((p) => p.id)) })}</h2>${liar ? `<p class="twins">🤥 ${t("t_liar", liar)}</p>` : ""}${eye ? `<p class="twins">🔎 ${t("t_eye", eye)}</p>` : ""}<div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]};--n:${nose(p)}"><div class="face">${esc(p.av)}<i class="nose"></i></div><div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>${t("wins", { n: p.pts })}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${p.pts})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % 8]}"></i>`);
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
