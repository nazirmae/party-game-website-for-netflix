import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { CATEGORIES, HINTS, inLang } from "./carnage-words.js"; import { deal, hint, power, nightTargets, resolveNight, tally, badClue, guessed } from "./carnage-rules.js";
const { sfx } = snd, SECS = { deal: 45, night: 25, clue: 45, vote: 40, guess: 45 };

export function runCarnage(app, room) {
  const K = createKit(app, room, {
    app: "carnage", min: 4, need: "c_need", how: ["ch1", "ch2", "ch3", "ch4"], others: ["pirates", "potato"], option: { key: "talk", label: "c_talk", values: [30, 60, 90] },
    fresh: { talk: 60, at: "deal", step: 0, roles: {}, dead: {}, clues: {}, used: [], tip: [], seen: [], ans: {}, who: [] }, player: { pts: 0 },
    frame, state, act, begin,
  });
  const { G, P, nm } = K; let end = 0, secs = 1, deny = {}, skip = false, dark = false;
  const alive = () => G.players.filter((p) => !G.dead[p.id]).map((p) => p.id), role = (r) => G.players.find((p) => G.roles[p.id] === r)?.id, word = () => inLang(G.word, getLang());
  const PHASES = ["deal", "night", "clue", "talk", "vote", "guess"];
  function choices(id) { const live = alive(); return G.phase === "night" ? nightTargets(id, G.roles[id], G.round, live, G.lastGuard) : G.phase === "vote" ? [...live.filter((x) => x !== id), "skip"] : []; }
  function state() {
    const on = G.phase !== "lobby" && G.phase !== "podium";
    return { step: G.step, secs, left: Math.max(0, end - Date.now()), who: G.who, done: Object.keys(G.ans), winner: G.phase === "podium" ? G.winner : null, imp: G.phase === "podium" ? role("imp") : null,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, out: !!G.dead[p.id] })),
      ...(on ? { hands: Object.fromEntries(G.players.filter((p) => !p.bot).map(({ id }) => { const r = G.roles[id]; return [id, { role: r, word: r === "imp" ? null : word(), cat: `${CATEGORIES[G.cat].icon} ${inLang(CATEGORIES[G.cat].name, getLang())}`, tip: r === "wit" ? G.tip : [], power: G.phase === "night" ? power(r, G.round) : null, to: G.dead[id] ? [] : choices(id), deny: deny[id] }]; })) } : {}) };
  }
  function begin() {
    Object.assign(G, { roles: deal(G.players.map((p) => p.id)), dead: {}, clues: {}, used: [], round: 1, lastGuard: null, winner: null, at: "deal", order: shuffle(G.players.map((p) => p.id)) });
    G.tip = hint(G.roles);
    let bag = CATEGORIES.flatMap((c, i) => c.words.map((w) => [i, w])).filter(([, w]) => !G.seen.includes(w)); if (!bag.length) { G.seen = []; bag = [[0, CATEGORIES[0].words[0]]]; }
    [G.cat, G.word] = shuffle(bag)[0]; G.seen.push(G.word); show();
  }

  /* drawing */
  const ui = {};
  function frame() {
    app.className = "stage eerie" + (dark ? " dark" : ""); app.innerHTML = `<div class="moon"></div><div class="hill"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><div class="house"><div class="roof"></div><div class="rooms"></div></div><button class="btn now" hidden></button><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "clock", "rooms", "now"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  const night = (yes) => { dark = yes; app.classList.toggle("dark", yes); };
  const roomOf = (id) => $$(".room", ui.rooms).find((r) => r.dataset.id === id);
  function rooms() {
    ui.isl.textContent = G.phase === "deal" ? "" : t(dark ? "c_night" : "round", { a: G.round });
    ui.rooms.className = "rooms n" + G.players.length;
    ui.rooms.innerHTML = G.players.map((p) => `<div class="room ${G.dead[p.id] ? "gone" : ""}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]}"><div class="pane"><span>${G.dead[p.id] ? "🪦" : esc(p.av)}</span><i class="mark">✔</i></div><div class="plate"><span>${esc(p.name)}</span></div><div class="notes">${(G.clues[p.id] ?? []).slice(-2).map((c) => `<em>${esc(c || "…")}</em>`).join("")}</div></div>`).join("");
    Object.keys(G.ans).forEach((id) => roomOf(id)?.classList.add("in"));
  }

  /* asking phones */
  function act(id, a) {
    if (!PHASES.includes(G.phase) || a.n !== G.step) return;
    if (G.phase === "talk") { if (a.kind === "now" && id === K.captain()) skip = true; return; }
    if (a.kind !== "do" || !G.who.includes(id) || G.ans[id]) return;
    if (G.phase === "night" || G.phase === "vote") { if (!choices(id).includes(a.to)) return; }
    if (G.phase === "clue") { const why = badClue(a.say, G.word, G.used, G.roles[id] === "imp"); if (why) { if (deny[id]?.k !== a.k) { deny[id] = { n: G.step, k: a.k, why }; K.changed(); } return; } }
    G.ans[id] = a.say || a.to || "ok"; roomOf(id)?.classList.add("in"); sfx("lock"); K.changed();
  }
  function bot(id) {
    const c = choices(id);
    if (G.phase === "clue") { const h = HINTS[G.cat].map((x) => inLang(x, getLang())).filter((x) => !badClue(x, G.word, G.used, G.roles[id] === "imp")); return h.length ? shuffle(h)[0] : "hmm"; }
    if (G.phase === "guess") return inLang(shuffle(CATEGORIES[G.cat].words)[0], getLang());
    if (G.phase === "vote") { const tip = G.roles[id] === "wit" ? G.tip.filter((x) => c.includes(x)) : []; return tip.length ? shuffle(tip)[0] : Math.random() < 0.3 ? "skip" : shuffle(c)[0]; }
    return c.length ? shuffle(c)[0] : "ok";
  }
  async function ask(phase, who, sec, wait, least = 0) {
    Object.assign(G, { phase, who, ans: {}, step: G.step + 1 }); deny = {}; skip = false; secs = sec; end = Date.now() + sec * 1000; const t0 = Date.now(); rooms(); K.changed();
    const bots = who.filter((id) => P(id).bot).map((id) => ({ id, at: t0 + 1500 + Math.random() * 6000 })); ui.clock.hidden = false; let was = -1;
    while (Date.now() < end + 1800) {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s && s <= 5) sfx("tick"); }
      for (const b of bots) if (!G.ans[b.id] && Date.now() > b.at) { G.ans[b.id] = bot(b.id); roomOf(b.id)?.classList.add("in"); sfx("lock"); K.changed(); }
      if (skip || (who.length && who.every((id) => G.ans[id]) && Date.now() - t0 > least) || (!who.length && Date.now() > end)) break;
      await wait(200);
    }
    ui.clock.hidden = true; ui.now.hidden = true; return { ...G.ans };
  }
  const lull = () => { G.phase = "show"; G.step++; G.who = []; G.ans = {}; K.changed(); };

  /* the night and the day. Each step can be replayed from its start if the big screen reloads. */
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("carnage");
    for (;;) {
      if (G.at === "deal") { night(true); say(t("c_deal2")); await ask("deal", alive(), SECS.deal, wait); Object.assign(G, { at: "clue", i: 0, turns: null }); lull(); night(false); await wait(1200); }
      if (G.at === "night") {
        night(true); lull(); rooms(); say(""); sfx("horn"); K.show(`<div class="banner dusk"><h2>${t("c_night", { a: G.round })}</h2><p>${t("c_night2")}</p></div>`, "intro"); await wait(2600); K.show(""); say(t("c_night2"));
        const picks = await ask("night", alive(), SECS.night, wait, 7000), r = resolveNight(G.roles, G.round, alive(), picks);
        G.lastGuard = r.guarded; if (r.dead) G.dead[r.dead] = G.round; G.at = "clue"; G.i = 0; G.turns = null; lull();
        night(false); say(t("c_morning")); const victim = r.dead; if (victim) { rooms(); const el = roomOf(victim); el.classList.remove("gone"); $(".pane span", el).textContent = P(victim).av; } else rooms();
        await wait(2000);
        if (victim) { const el = roomOf(victim); sfx("boom"); el.classList.add("gone", "slain"); $(".pane span", el).textContent = "🪦"; say(t("c_dead", { a: nm(victim) })); } else { sfx("split"); say(r.saved ? t("c_saved", { a: nm(r.saved) }) : t("c_quiet")); }
        await wait(3200); if (alive().length <= 2) return finish("imp");
      }
      if (G.at === "clue") {
        G.turns ??= G.order.filter((id) => !G.dead[id]); if (G.round > 1 && G.i === 0) G.turns.push(...G.turns.splice(0, (G.round - 1) % G.turns.length));
        while (G.i < G.turns.length) {
          const id = G.turns[G.i]; say(t("c_clue", { a: nm(id) })); const asked = ask("clue", [id], SECS.clue, wait); roomOf(id)?.classList.add("turn"); const text = (await asked)[id] ?? "";
          (G.clues[id] ??= []).push(text); if (text) G.used.push(text); G.i++; rooms(); roomOf(id).classList.add("said"); say(`${nm(id)}: ${text ? esc(text) : t("c_noclue")}`); sfx(text ? "join" : "nope"); K.changed(); await wait(1500);
        }
        G.at = "talk";
      }
      if (G.at === "talk") { say(t("c_talking")); const talking = ask("talk", [], G.talk, wait); ui.now.hidden = false; ui.now.textContent = t("c_votenow"); ui.now.onclick = () => (skip = true); await talking; G.at = "vote"; }
      if (G.at === "vote") {
        say(t("c_vote")); const v = await ask("vote", alive(), SECS.vote, wait), out = tally(v); G.at = "night"; G.round++; if (out && G.roles[out] !== "imp") G.dead[out] = "v" + G.round; if (out && G.roles[out] === "imp") G.at = "guess"; lull(); G.round--; rooms(); G.round++;
        if (out) { const el = roomOf(out); el.classList.remove("gone"); $(".pane span", el).textContent = P(out).av; }
        for (const [from, to] of Object.entries(v)) if (to !== "skip") $(".notes", roomOf(to)).insertAdjacentHTML("beforeend", `<b style="--c:${COLORS[P(from).col]}">${esc(P(from).av)}</b>`);
        await wait(2600);
        if (!out) { say(t("c_tie")); sfx("nope"); await wait(2600); }
        else {
          roomOf(out).classList.add("turn"); say(t("c_chosen", { a: nm(out) })); sfx("curse"); await wait(2800);
          if (G.at === "guess") { say(t("c_caught", { a: nm(out) })); sfx("win"); roomOf(out).classList.add("evil"); await wait(2800); }
          else { say(t("c_wrong", { a: nm(out) })); sfx("boom"); roomOf(out).classList.add("gone"); $(".pane span", roomOf(out)).textContent = "🪦"; await wait(3000); if (alive().length <= 2) return finish("imp"); }
        }
      }
      if (G.at === "guess") {
        const id = role("imp"); say(t("c_guess", { a: nm(id) })); const text = (await ask("guess", [id], SECS.guess, wait))[id]; lull(); say(text ? t("c_said", { a: esc(text) }) : t("c_nosaid")); await wait(2400);
        return finish(text && guessed(text, G.word, CATEGORIES[G.cat].words) ? "imp" : "town");
      }
    }
  });
  function finish(w) { G.winner = w; const id = role("imp"); G.players.forEach((p) => { if (w === "imp" ? p.id === id : p.id !== id) p.pts += w === "imp" ? 3 : 1; }); podium(); }
  function podium() {
    G.phase = "podium"; G.step++; G.who = []; G.ans = {}; K.changed(); snd.playMusic(false); sfx(G.winner === "imp" ? "curse" : "win"); night(G.winner === "imp"); say(""); ui.isl.textContent = "";
    const imp = role("imp"), r = [...G.players].sort((a, b) => b.pts - a.pts);
    K.show(`<div class="verdict ${G.winner}"><div class="pane" style="--c:${COLORS[P(imp)?.col] ?? "#fff"}"><span>${esc(P(imp)?.av ?? "?")}</span></div><h2>${t(G.winner === "imp" ? "c_impwin" : "c_towin")}</h2><p>${P(imp) ? t("c_was", { a: nm(imp) }) : ""}</p><p>${t("c_word", { a: `<b>${esc(word())}</b>` })}</p><div class="tab">${r.map((p) => `<span style="--c:${COLORS[p.col]}">${esc(p.av)} ${esc(p.name)} <b>${p.pts}</b></span>`).join("")}</div>
      <div class="lob-b"><button class="btn gold" data-again>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div></div>`, "podium");
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") { rooms(); podium(); } else show();
}
