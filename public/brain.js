import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import { minds } from "./art.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { PROMPTS, STAR } from "./brain-words.js"; import { groups, score, kindOf, pickStar, twins } from "./brain-rules.js";
const { sfx } = snd, WRITE = 30, JUDGE = 15, GRACE = 3500;

export function runBrain(app, room) {
  const K = createKit(app, room, {
    app: "brain", min: 3, how: ["bh1", "bh2", "bh3", "bh4"], others: [], option: { key: "rounds", label: "b_rounds", values: [5, 7, 10] },
    fresh: { rounds: 7, at: "new", kind: "same", star: null, stars: [], q: null, ans: {}, merges: [], pairs: {}, seen: [] }, player: { pts: 0, delta: 0 },
    fast: () => K.G.phase === "judge", frame, state, act, begin,
  });
  const { G, P, nm } = K; let end = 0, skip = false, picked = null; const last = {};
  const gs = () => groups(G.ans, G.merges), ask = () => (G.q?.q ?? "").replaceAll("{a}", P(G.star)?.name ?? "?"), open = () => ["reveal", "judge", "score"].includes(G.phase);
  function state() {
    return { kind: G.kind, prompt: G.phase === "intro" ? "" : ask(), star: G.star, left: Math.max(0, end - Date.now()), rounds: G.rounds, done: Object.keys(G.ans), undo: G.merges.length > 0,
      groups: open() ? gs().map((g) => ({ text: g.text, ids: g.ids, at: G.players.findIndex((p) => p.id === g.ids[0]) })) : [], twins: G.phase === "podium" ? twins(G.pairs) : null,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, delta: p.delta, place: 1 + G.players.filter((q) => q.pts > p.pts).length })) };
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { pts: 0, delta: 0 })); Object.assign(G, { round: 0, at: "new", pairs: {}, stars: [], ans: {}, merges: [] }); show(); }

  /* drawing */
  const ui = {};
  function frame() {
    app.className = "stage mind"; app.innerHTML = `<div class="dots"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><h2 class="ask"></h2><div class="minds" hidden>${minds()}</div><div class="thinks"></div><button class="btn next" hidden></button><button class="btn undo" hidden></button><div class="heads"></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "clock", "ask", "minds", "thinks", "next", "undo", "heads", "fx"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  const head = (id) => $$(".head", ui.heads).find((h) => h.dataset.id === id);
  function heads() { ui.heads.className = "heads n" + G.players.length; ui.heads.innerHTML = G.players.map((p) => `<div class="head ${G.ans[p.id] && G.phase === "write" ? "in" : ""} ${p.id === G.star && G.kind === "target" ? "star" : ""}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]}"><div class="face">${esc(p.av)}<i class="mark">✔</i></div><div class="plate"><span>${esc(p.name)}</span><b>${p.pts}</b></div></div>`).join(""); }
  const card = (g, i) => `<button class="think ${g.ids.length > 1 ? "many" : ""} ${G.kind === "target" && g.ids.includes(G.star) ? "real" : ""}" data-at="${i}" data-id="${esc(g.ids[0])}" ${G.phase === "judge" ? "" : "disabled"} aria-pressed="${picked === g.ids[0]}"><b>${esc(g.text)}</b><span>${g.ids.map((id) => `<i style="--c:${COLORS[P(id).col]}">${esc(P(id).av)}</i>`).join("")}</span></button>`;
  function cards(list = gs()) {
    ui.thinks.className = "thinks k" + Math.min(8, gs().length); ui.thinks.innerHTML = list.map(card).join("");
    $$(".think", ui.thinks).forEach((b) => (b.onclick = () => { const id = b.dataset.id; if (!picked) picked = id; else { if (picked !== id) merge(picked, id); picked = null; } cards(); }));
  }
  function merge(a, b) { if (G.phase !== "judge") return; G.merges.push([a, b]); end = Math.max(end, Date.now() + 6000); sfx("split"); picked = null; cards(); ui.undo.hidden = false; K.changed(); }
  function undo() { if (G.phase !== "judge" || !G.merges.length) return; G.merges.pop(); sfx("tap"); picked = null; cards(); ui.undo.hidden = !G.merges.length; K.changed(); }

  /* what phones do */
  function act(id, a) {
    if (a.kind === "write") { if (G.phase !== "write" || G.ans[id] || !a.say) return; G.ans[id] = a.say.slice(0, 24); head(id)?.classList.add("in"); sfx("lock"); return K.changed(); }
    if (G.phase !== "judge" || id !== K.captain() || last[id] === a.k) return;
    if (a.kind === "next") { last[id] = a.k; skip = true; }
    if (a.kind === "undo") { last[id] = a.k; undo(); }
    if (a.kind === "merge") { last[id] = a.k; const [x, y] = a.to.split("+").map((i) => G.players[+i]?.id); if (x && y && x !== y && G.ans[x] && G.ans[y] && !gs().some((g) => g.ids.includes(x) && g.ids.includes(y))) merge(x, y); }
  }
  async function clock(wait, until, each, grace = 0) {
    let was = -1; ui.clock.hidden = false;
    while (Date.now() < end + grace && !until()) { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s && s <= 5) sfx("tick"); } each?.(); await wait(200); }
    ui.clock.hidden = true;
  }

  /* the show. G.at says where to pick up again if the big screen reloads. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("brain");
    for (;;) {
      if (G.at === "new") {
        if (G.round >= G.rounds) return podium();
        G.round++; G.kind = kindOf(G.round, G.rounds); G.star = G.kind === "target" ? pickStar(G.players, G.stars) : null; if (G.kind === "target" && !G.star) G.kind = "same"; if (G.star) G.stars.push(G.star);
        const all = (G.kind === "target" ? STAR : PROMPTS)[getLang()]; let bag = all.filter((p) => !G.seen.includes(p.q)); if (!bag.length) { G.seen = G.seen.filter((q) => !all.some((p) => p.q === q)); bag = all; }
        G.q = shuffle(bag)[0]; G.seen.push(G.q.q); G.ans = {}; G.merges = []; G.players.forEach((p) => (p.delta = 0)); G.at = "intro";
      }
      ui.isl.textContent = G.round === G.rounds ? t("b_last") : t("b_round", { a: G.round, b: G.rounds });
      if (G.at === "intro") {
        G.phase = "intro"; ui.ask.textContent = ""; ui.thinks.innerHTML = ""; ui.minds.hidden = true; say(""); heads(); K.changed(); sfx("horn"); const v = { a: G.star ? nm(G.star) : "" };
        K.show(`<div class="banner b-${G.kind}"><small>${ui.isl.textContent}</small><h2>${t("b_" + G.kind, v)}</h2><p>${t("b_" + G.kind + "_d", v)}</p></div>`, "intro"); await wait(G.round < 4 ? 4200 : 3000); K.show(""); G.at = "write";
      }
      if (G.at === "write") {
        G.phase = "write"; end = Date.now() + WRITE * 1000; heads(); ui.ask.textContent = ask(); ui.minds.hidden = false; ui.thinks.innerHTML = ""; say(t(G.kind === "target" ? "b_write_t" : G.kind === "odd" ? "b_write_o" : "b_write", { a: G.star ? nm(G.star) : "" })); K.changed();
        const bots = G.players.filter((p) => p.bot && !G.ans[p.id]).map((p) => ({ id: p.id, at: Date.now() + 2500 + Math.random() * 8000 }));
        await clock(wait, () => G.players.every((p) => G.ans[p.id]), () => { for (const b of bots) if (!G.ans[b.id] && Date.now() > b.at) act(b.id, { kind: "write", say: G.q.a[Math.floor(Math.random() ** 1.7 * G.q.a.length)] }); }, GRACE); G.at = "judge";
      }
      if (G.at === "judge") {
        picked = null; G.phase = "reveal"; ui.minds.hidden = true; ui.ask.textContent = ask(); heads(); say(""); K.changed(); await wait(700);
        const all = gs(), star = (g) => G.kind === "target" && g.ids.includes(G.star), order = all.map((g) => g).reverse().sort((a, b) => star(a) - star(b));
        if (!all.length) { say(t("b_none")); sfx("nope"); await wait(2500); }
        cards(all); const els = Object.fromEntries($$(".think", ui.thinks).map((e) => [e.dataset.id, e])); Object.values(els).forEach((e) => e.classList.add("wait"));
        for (const g of order) { els[g.ids[0]].classList.remove("wait"); sfx(g.ids.length > 1 ? "coin" : "tap"); if (star(g)) say(t("b_real", { a: nm(G.star), b: esc(g.text) })); await wait(Math.max(450, 1100 - order.length * 80)); }
        if (all.length > 1) {
          G.phase = "judge"; skip = false; end = Date.now() + JUDGE * 1000; cards(); const c = K.captain(); say(c ? t("b_judge", { a: nm(c) }) : t("b_judge0"));
          ui.next.hidden = false; ui.next.textContent = t("b_next"); ui.next.onclick = () => (skip = true); ui.undo.hidden = !G.merges.length; ui.undo.textContent = t("b_undo"); ui.undo.onclick = undo; K.changed();
          await clock(wait, () => skip); ui.next.hidden = ui.undo.hidden = true;
        }
        const fin = gs(), pts = score(G.kind, fin, G.star); picked = null; G.phase = "score"; G.at = "new";
        G.players.forEach((p) => { p.delta = pts[p.id] ?? 0; p.pts += p.delta; });
        if (G.kind !== "odd") for (const g of fin) g.ids.forEach((a, i) => g.ids.slice(i + 1).forEach((b) => { const k = [a, b].sort().join("|"); G.pairs[k] = (G.pairs[k] ?? 0) + 1; }));
        cards(); heads(); K.changed(); const one = fin.length === 1 && fin[0].ids.length === G.players.length, won = G.players.filter((p) => p.delta);
        for (const p of won) { const h = head(p.id); h.classList.add("up"); h.insertAdjacentHTML("beforeend", `<b class="pop">+${p.delta}</b>`); }
        say(t(one && G.kind !== "odd" ? "b_one" : won.length ? (G.kind === "odd" ? "b_odds" : G.kind === "target" ? "b_reads" : "b_synced") : "b_zero")); sfx(won.length ? "coin" : "nope");
        if (one && G.kind !== "odd") { app.classList.add("party"); sfx("win"); } await wait(3800); app.classList.remove("party");
      }
    }
  });
  function podium() {
    G.phase = "podium"; G.at = "new"; K.changed(); snd.playMusic(false); sfx("win"); say(""); ui.isl.textContent = ""; ui.ask.textContent = ""; ui.thinks.innerHTML = ""; ui.heads.innerHTML = "";
    const pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length, r = [...G.players].sort((a, b) => b.pts - a.pts), top = r.filter((p) => p.pts === r[0].pts), tw = twins(G.pairs), ok = tw?.ids.every(P);
    K.show(`<h2>${t(top.length > 1 ? "b_tie" : "b_win", { a: K.names(top.map((p) => p.id)) })}</h2>${ok ? `<p class="twins">🧠 ${t("b_twins", { a: K.names(tw.ids), n: tw.n })}</p>` : ""}<div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}"><div class="face">${esc(p.av)}</div><div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>${t("wins", { n: p.pts })}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${p.pts})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % 8]}"></i>`);
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
