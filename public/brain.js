import { t, getLang } from "./i18n.js"; import { $, $$, esc, saved, COLORS } from "./util.js"; import { minds } from "./art.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { PROMPTS, STAR, TAP, MORE, THEMES } from "./brain-words.js"; import { groups, score, plan, pickStar, twins, pairUp, banned, average, starts, starry, TIP, KINDS, PICK, ALONE } from "./brain-rules.js";
const { sfx } = snd, TIME = { fast: 12, this: 14, emoji: 16, who: 18, number: 22, color: 14, few: 14, many: 22, act: 16, rather: 20, out: 18, spot: 15, trap: 16, pref: 20 }, JUDGE = 15, GRACE = 3500;

export function runBrain(app, room) {
  const K = createKit(app, room, {
    app: "brain", min: 3, how: ["bh1", "bh2", "bh3", "bh4"], option: { key: "rounds", label: "b_rounds", values: [5, 10, 15, 20, 30] },
    fresh: { rounds: 10, plan: [], teams: [], known: [], hot: [], sync: [0, 0], at: "new", kind: "same", star: null, stars: [], q: null, ans: {}, merges: [], pairs: {}, seen: [] }, player: { pts: 0, delta: 0, boost: true, run: 0 },
    fast: () => K.G.phase === "judge", frame, state, act, begin,
  });
  const { G, P, nm } = K;
  // What has been asked before, on any night, so nothing comes back until its list runs out.
  const past = saved.get("gpBrain") ?? {}; G.seen = [...new Set([...(past.seen ?? []), ...(G.seen ?? [])])]; const left = Array.isArray(past.left) ? past.left.filter((k) => KINDS.includes(k)) : [];
  const remember = () => saved.set("gpBrain", { seen: G.seen, left });
  let end = 0, skip = false, picked = null; const last = {};
  const picks = () => PICK.includes(G.kind), secs = () => TIME[G.kind] ?? 30, shown = (x) => (G.kind === "who" || G.kind === "act" ? P(x)?.name ?? "?" : x), team = (id) => (G.teams ?? []).find((x) => x.includes(id)) ?? [];
  const teamsText = () => G.teams.map((x) => x.map(nm).join(" + ")).join(" &nbsp;·&nbsp; "), opts = () => (G.kind === "who" || G.kind === "act" ? G.players.map((p) => p.id) : picks() && G.kind !== "number" && G.kind !== "many" ? G.q.a : []);
  const gs = () => { const l = groups(G.kind === "many" ? Object.fromEntries(Object.entries(G.ans).map(([id, x]) => [id, x.slice(1)])) : G.ans, G.merges, picks()); return G.kind === "number" || G.kind === "many" ? l.sort((a, b) => a.text - b.text) : l; }, ask = () => (G.q?.q ?? "").replaceAll("{a}", P(G.star)?.name ?? "?"), open = () => ["reveal", "judge", "score"].includes(G.phase);
  function state() {
    return { kind: G.kind, prompt: G.phase === "intro" ? "" : ask(), star: G.star, left: Math.max(0, end - Date.now()), ms: secs() * 1000, opts: G.phase === "write" ? opts().map((v) => ({ v, t: shown(v) })) : [], letter: G.kind === "letter" ? G.q.q.slice(-1) : null, ban: G.kind === "ban" && G.phase === "write" ? G.q.a[0] : null, teams: G.kind === "duo" ? G.teams : [], rounds: G.rounds, done: Object.keys(G.ans), undo: G.merges.length > 0,
      groups: open() ? gs().map((g) => ({ text: shown(g.text), ids: g.ids, at: G.players.findIndex((p) => p.id === g.ids[0]) })) : [], twins: G.phase === "podium" ? twins(G.pairs) : null,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, delta: p.delta, boost: !!p.boost, hot: (G.hot ?? []).includes(p.id), place: 1 + G.players.filter((q) => q.pts > p.pts).length })) };
  }
  const theme = (k) => `${THEMES[k].icon} ${esc(THEMES[k][getLang()])}`;
  // The wheel of themes: slows down and lands on the theme of the question that comes next.
  async function spin(wait) {
    const all = Object.keys(THEMES), at = all.indexOf(G.q.th), n = all.length, total = n * 2 + at;
    K.show(`<div class="bw-wheel"><i class="bw-pin"></i><div class="bw-disc">${all.map((k, i) => `<b style="--a:${(360 / n) * i}deg">${THEMES[k].icon}</b>`).join("")}</div><h2>&nbsp;</h2></div>`, "intro");
    const disc = $(".bw-disc", app); await wait(60); if (disc) disc.style.transform = `rotate(${(-360 / n) * total}deg)`;
    for (let i = 0; i < 12; i++) { sfx("tick"); await wait(60 + i * i * 2.6); } await wait(500);
    $(".bw-wheel h2", app).innerHTML = theme(G.q.th); sfx("coin"); await wait(1700);
  }
  function begin() { G.players.forEach((p) => Object.assign(p, { pts: 0, delta: 0, boost: true, run: 0 })); Object.assign(G, { round: 0, at: "new", plan: plan(G.rounds, Math.random, left), sync: [0, 0], teams: [], hot: [], pairs: {}, stars: [], ans: {}, merges: [] }); remember(); show(); }

  /* drawing */
  const ui = {};
  function frame() {
    app.className = "stage mind"; app.innerHTML = `<div class="dots"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><h2 class="ask"></h2><div class="minds" hidden>${minds()}</div><div class="thinks"></div><button class="btn next" hidden></button><button class="btn undo" hidden></button><div class="heads"></div><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "clock", "ask", "minds", "thinks", "next", "undo", "heads", "fx"]) ui[k] = $("." + k, app); K.tools();
  }
  // Long questions get smaller letters, and emoji puzzles get no outline (it would paint them black).
  const put = (q) => { ui.ask.textContent = q; ui.ask.className = "ask" + (G.kind === "pics" && q ? " bw-pics" : q.length > 52 ? " bw-long" : ""); };
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  const head = (id) => $$(".head", ui.heads).find((h) => h.dataset.id === id);
  function heads() { ui.heads.className = "heads n" + G.players.length; ui.heads.innerHTML = G.players.map((p) => `<div class="head ${G.ans[p.id] && G.phase === "write" ? "in" : ""} ${p.id === G.star && starry(G.kind) ? "star" : ""}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]}"><div class="face">${esc(p.av)}<i class="mark">✔</i></div><div class="plate"><span>${esc(p.name)}</span><b>${p.pts}</b></div></div>`).join(""); }
  const card = (g, i) => `<button class="think ${g.ids.length > 1 ? "many" : ""} ${starry(G.kind) && g.ids.includes(G.star) ? "real" : ""}" data-at="${i}" data-id="${esc(g.ids[0])}" ${G.phase === "judge" ? "" : "disabled"} aria-pressed="${picked === g.ids[0]}"><b>${esc(shown(g.text))}</b><span>${g.ids.map((id) => `<i style="--c:${COLORS[P(id).col]}">${esc(P(id).av)}</i>`).join("")}</span></button>`;
  function cards(list = gs()) {
    ui.thinks.className = "thinks k" + Math.min(8, gs().length) + " t-" + G.kind; ui.thinks.innerHTML = list.map(card).join("");
    $$(".think", ui.thinks).forEach((b) => (b.onclick = () => { const id = b.dataset.id; if (!picked) picked = id; else { if (picked !== id) merge(picked, id); picked = null; } cards(); }));
  }
  function merge(a, b) { if (G.phase !== "judge") return; G.merges.push([a, b]); end = Math.max(end, Date.now() + 6000); sfx("split"); picked = null; cards(); ui.undo.hidden = false; K.changed(); }
  function undo() { if (G.phase !== "judge" || !G.merges.length) return; G.merges.pop(); sfx("tap"); picked = null; cards(); ui.undo.hidden = !G.merges.length; K.changed(); }

  const fits = (s, id) => (G.kind === "many" ? /^[yn]\d$/.test(s) && +s[1] <= G.players.length : G.kind === "act" ? s !== id && opts().includes(s) : G.kind === "letter" ? starts(s, G.q.q.slice(-1)) : G.kind === "number" ? /^\d{1,3}$/.test(s) && +s <= 100 : picks() ? opts().includes(s) : G.kind === "ban" ? !banned(s, G.q.a[0]) : true);
  const botSays = (id) => (G.kind === "many" ? "yn"[Math.floor(Math.random() * 2)] + Math.floor(Math.random() * (G.players.length + 1)) : G.kind === "act" ? shuffle(opts().filter((x) => x !== id)) : G.kind === "number" ? String(25 + Math.floor(Math.random() * 60)) : picks() ? opts() : G.kind === "ban" ? G.q.a.slice(1) : G.q.a);

  /* what phones do */
  function act(id, a) {
    if (a.kind === "write") { if (G.phase !== "write" || G.ans[id] || !a.say || !fits(a.say, id)) return; if (a.k === 1 && P(id).boost) { P(id).boost = false; G.hot.push(id); } G.ans[id] = picks() ? a.say : a.say.slice(0, 24); head(id)?.classList.add("in"); sfx("lock"); return K.changed(); }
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
        if (G.plan?.length !== G.rounds) G.plan = plan(G.rounds, Math.random, left); G.round++; G.kind = G.plan[G.round - 1]; G.teams = G.kind === "duo" ? pairUp(G.players.map((p) => p.id)) : []; G.star = starry(G.kind) ? pickStar(G.players, G.stars) : null; if (starry(G.kind) && !G.star) G.kind = "same"; if (G.star) G.stars.push(G.star);
        const all = (G.kind === "target" ? STAR : picks() ? TAP[G.kind] : MORE[G.kind] ?? PROMPTS)[getLang()].filter((p) => G.kind !== "wheel" || p.th); let bag = all.filter((p) => !G.seen.includes(p.q)); if (!bag.length) { G.seen = G.seen.filter((q) => !all.some((p) => p.q === q)); bag = all; }
        G.q = shuffle(bag)[0]; G.seen.push(G.q.q); remember(); G.ans = {}; G.hot = []; G.merges = []; G.players.forEach((p) => (p.delta = 0)); G.at = "intro";
      }
      ui.isl.textContent = G.round === G.rounds ? t("b_last") : t("b_round", { a: G.round, b: G.rounds });
      if (G.at === "intro") {
        G.phase = "intro"; put(""); ui.thinks.innerHTML = ""; ui.minds.hidden = true; say(""); heads(); K.changed(); sfx("horn"); const v = { a: G.star ? nm(G.star) : "" };
        K.show(`<div class="banner b-${G.kind}"><small>${ui.isl.textContent}${G.q.th && G.kind !== "wheel" ? ` · ${theme(G.q.th)}` : ""}</small><h2>${t("b_" + G.kind, v)}</h2><p>${G.kind === "duo" ? `${t("b_duo_d")}<br>${teamsText()}` : t("b_" + G.kind + "_d", v)}</p></div>`, "intro"); const first = !G.known.includes(G.kind); if (first) G.known.push(G.kind); await wait(G.kind === "duo" ? 5200 : first ? 4400 : 2800); if (G.kind === "wheel") await spin(wait); K.show(""); G.at = G.kind === "act" ? "show" : "write";
      }
      if (G.at === "show") {
        G.phase = "show"; K.changed(); put(""); say("");
        K.show(`<div class="banner b-act"><small>${t("b_all")}</small><h2 class="dare">${esc(ask())}</h2><p class="cd">3</p></div>`, "intro"); await wait(1600);
        for (const n of [3, 2, 1]) { $(".cd", app).textContent = n; sfx("tick"); await wait(800); } sfx("horn"); $(".cd", app).textContent = t("b_now"); $(".banner", app).classList.add("live"); await wait(6000); K.show(""); G.at = "write";
      }
      if (G.at === "write") {
        G.phase = "write"; end = Date.now() + secs() * 1000; heads(); put(ask()); ui.minds.hidden = false; ui.thinks.innerHTML = ""; say(G.kind === "duo" ? teamsText() : t(TIP[G.kind] ?? "b_write", { a: G.star ? nm(G.star) : G.kind === "letter" ? `<b style="--c:#ffd23f">${esc(G.q.q.slice(-1))}</b>` : G.kind === "ban" ? `<b style="--c:#ff9d94">${esc(G.q.a[0])}</b>` : "" })); K.changed();
        const bots = G.players.filter((p) => p.bot && !G.ans[p.id]).map((p) => ({ id: p.id, at: Date.now() + 2000 + Math.random() * (secs() > 20 ? 8000 : 5000) }));
        await clock(wait, () => G.players.every((p) => G.ans[p.id]), () => { for (const b of bots) if (!G.ans[b.id] && Date.now() > b.at) { const l = [botSays(b.id)].flat(); act(b.id, { kind: "write", k: Math.random() < 0.1 ? 1 : 0, say: l[Math.floor(Math.random() ** 1.7 * l.length)] }); } }, GRACE); G.at = "judge";
      }
      if (G.at === "judge") {
        picked = null; G.phase = "reveal"; ui.minds.hidden = true; put(ask()); heads(); say(""); K.changed(); await wait(700);
        const all = gs(), star = (g) => starry(G.kind) && g.ids.includes(G.star), order = all.map((g) => g).reverse().sort((a, b) => star(a) - star(b));
        if (!all.length) { say(t("b_none")); sfx("nope"); await wait(2500); }
        cards(all); const els = Object.fromEntries($$(".think", ui.thinks).map((e) => [e.dataset.id, e])); Object.values(els).forEach((e) => e.classList.add("wait"));
        for (const g of order) { els[g.ids[0]].classList.remove("wait"); sfx(g.ids.length > 1 ? "coin" : "tap"); if (star(g)) say(t("b_real", { a: nm(G.star), b: esc(g.text) })); await wait(Math.max(450, 1100 - order.length * 80)); }
        if (all.length > 1 && !picks()) {
          G.phase = "judge"; skip = false; end = Date.now() + JUDGE * 1000; cards(); const c = K.captain(); say(c ? t("b_judge", { a: nm(c) }) : t("b_judge0"));
          ui.next.hidden = false; ui.next.textContent = t("b_next"); ui.next.onclick = () => (skip = true); ui.undo.hidden = !G.merges.length; ui.undo.textContent = t("b_undo"); ui.undo.onclick = undo; K.changed();
          await clock(wait, () => skip); ui.next.hidden = ui.undo.hidden = true;
        }
        const fin = gs(), yes = Object.values(G.ans).filter((x) => x[0] === "y").length, pts = score(G.kind, fin, G.star, G.teams, yes), one = fin.length === 1 && fin[0].ids.length === G.players.length, bonus = one && ![...ALONE, "this", "rather", "out", "target", "pref", "duo", "two"].includes(G.kind); picked = null; G.phase = "score"; G.at = "new";
        G.players.forEach((p) => { p.delta = ((pts[p.id] ?? 0) + (bonus ? 2 : 0)) * (G.hot.includes(p.id) ? 2 : 1); p.run = G.kind === "act" ? p.run ?? 0 : p.delta ? (p.run ?? 0) + 1 : 0; p.fire = G.kind !== "act" && p.run === 3; if (p.fire) { p.delta += 2; p.run = 0; } p.pts += p.delta; });
        if (!ALONE.includes(G.kind)) { const n = G.players.length; G.sync[0] += fin.reduce((s, g) => s + (g.ids.length * (g.ids.length - 1)) / 2, 0); G.sync[1] += (n * (n - 1)) / 2; }
        if (!ALONE.includes(G.kind)) for (const g of fin) g.ids.forEach((a, i) => g.ids.slice(i + 1).forEach((b) => { const k = [a, b].sort().join("|"); G.pairs[k] = (G.pairs[k] ?? 0) + 1; }));
        cards(); heads(); K.changed(); if (G.kind === "number" || G.kind === "many") $$(".think", ui.thinks).forEach((e) => { if (pts[e.dataset.id] === 3) e.classList.add("real"); }); const won = G.players.filter((p) => p.delta);
        for (const p of won) { const h = head(p.id); h.classList.add("up"); h.insertAdjacentHTML("beforeend", `<b class="pop">${G.hot.includes(p.id) ? "⚡" : ""}${p.fire ? "🔥" : ""}+${p.delta}</b>`); }
        const m = Math.max(0, ...fin.map((g) => g.ids.length)), fire = G.players.filter((p) => p.fire);
        const boom = G.kind === "trap" ? fin.filter((g) => pts[g.ids[0]] === 0) : [];
        if (G.kind === "trap") $$(".think", ui.thinks).forEach((e) => e.classList.toggle("bw-boom", boom.some((g) => g.ids[0] === e.dataset.id)));
        say(G.kind === "trap" && fin.length ? (boom.length ? t("b_boom", { a: boom.flatMap((g) => g.ids).length > 3 ? t("b_many_in", { n: boom.flatMap((g) => g.ids).length }) : K.names(boom.flatMap((g) => g.ids)) }) : t("b_safe")) : G.kind === "out" && won.length && fin[0].ids.length !== fin[1]?.ids.length ? t("b_bye", { a: esc(fin[0].text) }) : G.kind === "two" && won.length ? t("b_twos") : G.kind === "many" && fin.length ? t("b_were", { n: yes }) : G.kind === "act" && fin.length ? t("b_star", { a: K.names(fin.filter((g) => g.ids.length === m).map((g) => g.text)) }) : G.kind === "few" && won.length ? t(fin[0].ids.length === fin[1]?.ids.length ? "b_half" : "b_fews") : G.kind === "number" && fin.length ? t("b_avg", { n: average(fin) }) : t(bonus ? "b_one" : G.kind === "duo" && won.length ? "b_duos" : won.length ? (G.kind === "odd" ? "b_odds" : starry(G.kind) ? "b_reads" : "b_synced") : "b_zero")); sfx(won.length ? "coin" : "nope");
        if (bonus) { app.classList.add("party"); sfx("win"); } await wait(fire.length ? 2600 : 3800); if (fire.length) { say(t("b_fire", { a: K.names(fire.map((p) => p.id)) })); sfx("coin"); await wait(2400); } app.classList.remove("party");
      }
    }
  });
  function podium() {
    G.phase = "podium"; G.at = "new"; K.crown(G.players.filter((p) => p.pts === Math.max(...G.players.map((q) => q.pts))).map((p) => p.id)); K.changed(); snd.playMusic(false); sfx("win"); say(""); ui.isl.textContent = ""; put(""); ui.thinks.innerHTML = ""; ui.heads.innerHTML = "";
    const pl = (p) => 1 + G.players.filter((q) => q.pts > p.pts).length, r = [...G.players].sort((a, b) => b.pts - a.pts), top = r.filter((p) => p.pts === r[0].pts), tw = twins(G.pairs), ok = tw?.ids.every(P), pct = G.sync?.[1] ? Math.round((100 * G.sync[0]) / G.sync[1]) : null;
    const mine = (p) => Object.entries(G.pairs).reduce((s, [k, n]) => s + (k.split("|").includes(p.id) ? n : 0), 0), low = Math.min(...G.players.map(mine)), odd = G.players.filter((p) => mine(p) === low);
    K.show(`<h2>${t(top.length > 1 ? "b_tie" : "b_win", { a: K.names(top.map((p) => p.id)) })}</h2>${ok ? `<p class="twins">🧠 ${t("b_twins", { a: K.names(tw.ids), n: tw.n })}</p>` : ""}${pct !== null ? `<p class="twins">💞 ${t("b_sync", { n: pct })}${odd.length === 1 ? ` &nbsp; 👽 ${t("b_weird", { a: nm(odd[0].id) })}` : ""}</p>` : ""}<div class="pod">${[r[1], r[0], r[2]].map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}"><div class="face">${esc(p.av)}</div><div><em>${pl(p)}</em><b>${esc(p.name)}</b><span>${t("wins", { n: p.pts })}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${pl(p)}. ${esc(p.av)} ${esc(p.name)} (${p.pts})`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    for (let i = 0; i < 40; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % 8]}"></i>`);
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
