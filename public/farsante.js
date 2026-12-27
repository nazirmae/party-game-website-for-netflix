// ¿Quién es el Farsante? on the big screen: a masked ball in an opera house. Same rules as ever, new show.
import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { inLang } from "./carnage-words.js"; import { CATEGORIES } from "./farsante-words.js"; import { deal, power, targets, resolveNight, tally, turnOrder, badClue, guessed } from "./farsante-rules.js"; import { actor, emblem } from "./cast.js";
const { sfx } = snd, SECS = { deal: 60, clue: 60, talk: 60, vote: 60, guess: 60, night: 20 }, PHASES = Object.keys(SECS);

export function runFarsante(app, room) {
  const K = createKit(app, room, {
    app: "farsante", min: 3, max: 10, noBots: true, how: ["kh1", "kh2", "kh3", "kh4"], option: { key: "night", label: "k_mode", values: [0, 1], show: (n) => t(n ? "k_night" : "k_classic") },
    fresh: { night: 0, at: "deal", step: 0, roles: {}, dead: {}, clues: {}, used: [], seen: [], ans: {}, who: [], checks: [] }, player: { pts: 0 }, frame, state, act, begin,
  });
  const { G, P, nm } = K, ui = {}; let end = 0, secs = 1, deny = {}, skip = false, dark = false;
  const cast = () => (G.order ?? []).map(P).filter(Boolean), alive = () => cast().filter((p) => !G.dead[p.id]).map((p) => p.id), faker = () => G.players.find((p) => G.roles[p.id] === "F")?.id, word = () => inLang(G.word, getLang()), cat = () => CATEGORIES[G.cat];
  const choices = (id) => (G.dead[id] ? [] : G.phase === "night" ? targets(id, G.roles[id], G.round, alive()) : G.phase === "vote" ? alive().filter((x) => x !== id) : []);
  function state() {
    const on = !["lobby", "podium"].includes(G.phase), over = G.phase === "podium";
    return { step: G.step, secs, left: Math.max(0, end - Date.now()), who: G.who, done: Object.keys(G.ans), dark, winner: over ? G.winner : null, faker: over ? faker() : null, max: 10,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, pts: p.pts, out: !!G.dead[p.id] })),
      ...(on ? { hands: Object.fromEntries(G.players.map(({ id }) => { const r = G.roles[id]; return [id, { role: r, night: G.night, word: r === "F" ? null : word(), cat: `${cat().icon} ${inLang(cat().name, getLang())}`, power: G.phase === "night" ? power(r, G.round) : null, to: choices(id), notes: r === "D" ? G.checks.map((x) => [P(x)?.name ?? "", x === faker()]) : [], deny: deny[id] }]; })) } : {}) };
  }
  function begin() {
    const ids = shuffle(G.players.map((p) => p.id));
    Object.assign(G, { order: ids, roles: deal(ids, !!G.night), dead: {}, clues: {}, used: [], checks: [], round: 1, winner: null, at: "deal", i: 0, turns: null, shown: false });
    let bag = CATEGORIES.map((c, i) => [i, c.words.filter((w) => !G.seen.includes(w))]).filter(([, w]) => w.length); if (!bag.length) { G.seen = []; bag = CATEGORIES.map((c, i) => [i, c.words]); }
    const [c, words] = shuffle(bag)[0]; G.cat = c; G.word = shuffle(words)[0]; G.seen.push(G.word); show();
  }

  /* drawing */
  function frame() {
    app.className = "stage opera" + (dark ? " dark" : "");
    app.innerHTML = `<div class="wall"></div><div class="window"><i></i></div><div class="lamp">${"<i></i>".repeat(5)}</div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div><div class="spot"></div><div class="tiers"></div><button class="btn now" hidden></button><div class="fx"></div><div class="close" hidden></div><div class="overlay" hidden></div>`;
    for (const k of ["isl", "caption", "clock", "tiers", "now", "spot", "fx", "close"]) ui[k] = $("." + k, app); K.tools();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; }, boxOf = (id) => $$(".box", ui.tiers).find((b) => b.dataset.id === id), svg = (id) => $(".actor", boxOf(id));
  const night = (yes) => { dark = yes; app.classList.toggle("dark", yes); };
  const label = () => { app.classList.toggle("nocturne", !!G.night && !["lobby", "podium"].includes(G.phase)); ui.isl.innerHTML = G.phase === "lobby" || G.phase === "podium" ? "" : `${G.night ? `${t("round", { a: G.round })}<br>` : ""}<small>${cat().icon} ${esc(inLang(cat().name, getLang()))}</small>`; };
  function box(p, i) {
    const all = G.clues[p.id] ?? [], now = all.find((c) => c.r === G.round), old = all.filter((c) => c.r !== G.round).slice(-2);
    return `<div class="box ${G.dead[p.id] ? "empty" : ""} ${p.id in G.ans && G.who.length > 1 ? "in" : ""}" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--i:${i}"><div class="say">${now ? bubble(now.w) : ""}</div><div class="arch"></div><div class="soul">${actor(p.av)}</div><div class="rail"><b>${esc(p.name)}</b>${old.length ? `<small>${old.map((c) => esc(c.w || "—")).join(" · ")}</small>` : ""}<i class="mark">✔</i></div><div class="tokens"></div></div>`;
  }
  const bubble = (w) => `<span class="bubble ${w ? "" : "none"} ${w.length > 11 ? "long" : ""}">${w ? esc(w) : t("k_noclue")}</span>`;
  function boxes(enter) {
    label(); const n = cast().length, cut = n > 6 ? Math.floor(n / 2) : n, all = cast().map(box);
    ui.tiers.className = `tiers n${n} ${n > 6 ? "two" : "one"} ${enter ? "enter" : ""}`; ui.tiers.innerHTML = `<div class="tier">${all.slice(0, cut).join("")}</div>${n > 6 ? `<div class="tier">${all.slice(cut).join("")}</div>` : ""}`;
  }
  // Everybody's eyes go to one box (or wander when there is nobody to look at).
  function look(id) {
    const to = id && boxOf(id) && K.mid(boxOf(id));
    for (const b of $$(".box", ui.tiers)) { let x = 0, y = 0; if (to && b.dataset.id !== id) { const [bx, by] = K.mid(b), dx = to[0] - bx, dy = to[1] - by, d = Math.hypot(dx, dy) || 1; x = dx / d; y = dy / d; } else if (!to) { x = Math.random() * 2 - 1; y = Math.random() - 0.4; } b.style.setProperty("--lx", `${x * 6}px`); b.style.setProperty("--ly", `${y * 6}px`); }
  }
  function spotlight(id) {
    $$(".box.turn", ui.tiers).forEach((b) => b.classList.remove("turn")); ui.spot.classList.toggle("on", !!id); if (!id) return;
    const b = boxOf(id); b.classList.add("turn"); const [x, y] = K.mid($(".arch", b)); ui.spot.style.setProperty("--x", x + "px"); ui.spot.style.setProperty("--y", y + "px"); look(id);
  }
  const mood = (id, m, ms) => { const a = boxOf(id) && svg(id); if (!a) return; a.classList.remove("talk", "sad", "evil", "shock"); if (m) a.classList.add(m); if (ms) setTimeout(() => a.isConnected && a.classList.remove(m), ms); };
  function fly(html, from, to, ms = 650, cls = "") {
    const [x, y] = K.mid(from), [a, b] = K.mid(to), e = document.createElement("div"); e.className = "flyer " + cls; e.innerHTML = html; ui.fx.append(e);
    const at = (px, py, s, r) => `translate(${px}px,${py}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)`;
    e.animate([{ transform: at(x, y, 0.5, -20) }, { transform: at((x + a) / 2, Math.min(y, b) - 60, 1.35, 160), offset: 0.5 }, { transform: at(a, b, 1, 360) }], { duration: ms, easing: "cubic-bezier(.4,0,.5,1)", fill: "both" }).onfinish = () => e.remove();
  }
  // The close-up: one character, one spotlight.
  function close(title, id, { sub = "", cls = "", mask = true, mood: m = "", extra = "" } = {}) {
    ui.close.hidden = false; ui.close.className = "close " + cls; const p = P(id);
    ui.close.innerHTML = `<div class="rays"></div><h2>${title}</h2>${p ? `<div class="ace" style="--c:${COLORS[p.col]}">${actor(p.av, { mask, mood: m })}<b>${esc(p.name)}</b></div>` : ""}${extra}${sub ? `<p>${sub}</p>` : ""}`;
  }
  const open = () => { ui.close.hidden = true; ui.close.innerHTML = ""; };
  const confetti = () => { for (let i = 0; i < 60; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s;background:${COLORS[i % COLORS.length]}"></i>`); };

  /* asking phones */
  function act(id, a) {
    if (!PHASES.includes(G.phase) || a.n !== G.step) return;
    if (G.phase === "talk") { if (a.kind === "now" && id === K.captain()) skip = true; return; }
    if (a.kind !== "do" || !G.who.includes(id) || id in G.ans) return;
    if ((G.phase === "night" || G.phase === "vote") && !choices(id).includes(a.to)) return;
    if (G.phase === "clue") { const why = badClue(a.say, G.word, G.used, G.roles[id] === "F"); if (why) { if (deny[id]?.k !== a.k) { deny[id] = { n: G.step, k: a.k, why }; K.changed(); } return; } }
    if (G.phase === "guess" && !a.say) return;
    G.ans[id] = a.say || a.to || "ok"; if (G.who.length > 1) boxOf(id)?.classList.add("in"); sfx("lock"); K.changed();
  }
  async function ask(phase, who, wait, { least = 0, button = "k_skip", each } = {}) {
    Object.assign(G, { phase, who, ans: {}, step: G.step + 1 }); deny = {}; skip = false; secs = SECS[phase]; end = Date.now() + secs * 1000; const t0 = Date.now(); label(); K.changed();
    ui.clock.hidden = false; ui.now.hidden = !button; ui.now.textContent = button ? t(button) : ""; ui.now.onclick = () => (skip = true); let was = -1;
    while (Date.now() < end + (who.length ? 1500 : 0)) {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== was) { was = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 10); if (s && s <= 10 && phase !== "deal" && phase !== "night") sfx("tick"); each?.(s); }
      if (skip || (who.length && who.every((id) => id in G.ans) && Date.now() - t0 > least)) break; await wait(200);
    }
    ui.clock.hidden = true; ui.now.hidden = true; return { ...G.ans };
  }
  const lull = () => { G.phase = "show"; G.step++; G.who = []; G.ans = {}; K.changed(); };
  // Reloading the big screen picks up at G.at. Results are saved before they are acted out.
  const show = () => K.play(async (wait) => {
    frame(); snd.playMusic("farsante");
    for (;;) {
      if (G.at === "deal") {
        night(false); lull(); boxes(true); look(); say(""); sfx("horn"); K.show(`<div class="banner masked">${emblem()}<h2>${t("k_look")}</h2><p>${t("k_look_d")}</p></div>`, "intro"); await wait(2600); K.show("");
        for (const p of cast()) { fly('<b class="mini">?</b>', ui.caption, $(".arch", boxOf(p.id)), 600); sfx("tap"); await wait(130); }
        say(t("k_look")); await ask("deal", alive(), wait, { each: (s) => s % 3 || look() }); G.at = G.night ? "night" : "clue"; lull();
      }
      if (G.at === "night") {
        lull(); boxes(); spotlight(); say(""); night(true); sfx("night"); await wait(1500); say(`${t("k_dark")} ${t("k_dark_d")}`);
        const a = await ask("night", alive(), wait, { least: SECS.night * 1000, button: null, each: (s) => s % 4 || look() }), r = resolveNight(G.roles, G.round, alive(), a);
        if (r.checked && !G.checks.includes(r.checked)) G.checks.push(r.checked); if (r.dead) G.dead[r.dead] = G.round; Object.assign(G, { at: alive().length <= 2 ? "duel" : "clue", i: 0, turns: null }); lull();
        const gone = r.dead && boxOf(r.dead); boxes(); if (gone) boxOf(r.dead).classList.remove("empty"); night(false); sfx("morning"); say(`🌅 ${t("k_morning")}`); look(); await wait(2600);
        if (r.dead) { spotlight(r.dead); mood(r.dead, "shock"); await wait(900); boxOf(r.dead).classList.add("fall"); sfx("trap"); G.players.forEach((p) => p.id !== r.dead && mood(p.id, "shock", 2500)); say(t("k_outnight", { a: nm(r.dead) })); await wait(4200); boxOf(r.dead).classList.add("empty"); spotlight(); }
        else if (r.saved) { spotlight(r.saved); boxOf(r.saved).insertAdjacentHTML("beforeend", `<div class="guarded">🛡️</div>`); sfx("block"); say(t("k_saved", { a: nm(r.saved) })); await wait(4500); spotlight(); }
        else { say(t("k_quiet")); await wait(2600); }
      }
      if (G.at === "clue") {
        G.turns ??= turnOrder(alive(), G.round); boxes();
        while (G.i < G.turns.length) {
          const id = G.turns[G.i]; spotlight(id); sfx("turn"); say(t("k_turn", { a: nm(id) })); $(".say", boxOf(id)).innerHTML = `<span class="bubble typing"><i></i><i></i><i></i></span>`;
          const w = (await ask("clue", [id], wait))[id] ?? ""; (G.clues[id] ??= []).push({ r: G.round, w }); if (w) G.used.push(w); G.i++; lull();
          $(".say", boxOf(id)).innerHTML = bubble(w); say(""); mood(id, w ? "talk" : "sad", 1500); sfx(w ? "join" : "nope"); await wait(1900);
        }
        G.at = "talk"; spotlight();
      }
      if (G.at === "talk") {
        boxes(); say(t("k_talk")); sfx("turn"); const chat = () => { const l = shuffle(alive()); look(l[0]); mood(l[0], "talk", 1700); if (l.length > 3) mood(l[1], "talk", 1100); };
        await ask("talk", [], wait, { button: "k_votenow", each: (s) => s % 2 || chat() }); G.at = "vote";
      }
      if (G.at === "vote") {
        lull(); boxes(); look(); say(`🗳️ ${t("k_vote")}`); sfx("turn"); const live = alive(), v = await ask("vote", live, wait), out = tally(v);
        Object.assign(G, { chosen: out, at: "judge" }); lull(); $$(".box.in", ui.tiers).forEach((b) => b.classList.remove("in")); say(t("k_votes")); await wait(600);
        if (!Object.keys(v).length) { say(t("k_novotes")); await wait(1800); }
        for (const [from, to] of shuffle(Object.entries(v))) { const f = P(from), h = `<b class="votok" style="--c:${COLORS[f.col]}">${esc(f.av)}</b>`; look(to); fly(h, $(".soul", boxOf(from)), $(".tokens", boxOf(to)), 600); await wait(620); $(".tokens", boxOf(to)).insertAdjacentHTML("beforeend", h); sfx("lock"); await wait(180); }
        await wait(2400);
      }
      if (G.at === "judge") {
        const id = G.chosen; boxes();
        if (!id) { G.players.forEach((p) => mood(p.id, "sad")); say(t(G.night ? "k_tie" : "k_tie1")); sfx("nope"); await wait(4200); }
        else {
          const hit = id === faker(); close(t("k_chosen", { a: nm(id) }), id, { cls: "drum", mood: "shock" }); sfx("drum"); await wait(3000);
          ui.close.classList.replace("drum", "off"); sfx("throw"); await wait(650); $(".mask", ui.close).remove();
          const a = $(".actor", ui.close); a.classList.remove("shock"); a.classList.add(hit ? "evil" : "sad"); ui.close.className = "close " + (hit ? "caught" : "wrong"); $("h2", ui.close).innerHTML = t(hit ? "k_caught" : "k_notf"); sfx(hit ? "win" : "nope"); await wait(3600);
        }
        if (id === faker()) G.at = "guess"; else if (!G.night) G.at = "escape";
        else { if (id) G.dead[id] = "v" + G.round; G.round++; Object.assign(G, { at: alive().length <= 2 ? "duel" : "night", i: 0, turns: null }); }
        K.changed(); open();
        if (id && G.at !== "guess" && G.night) { G.round--; boxes(); G.round++; const b = boxOf(id); b.classList.remove("empty"); say(t("k_out", { a: nm(id) })); mood(id, "sad"); await wait(700); b.classList.add("fall"); sfx("trap"); await wait(2600); b.classList.add("empty"); }
      }
      if (G.at === "escape") {
        close(t("k_was"), faker(), { cls: "shade" }); sfx("drum"); await wait(2600); const id = faker();
        close(nm(id), id, { cls: "caught", mask: false, mood: "evil", sub: t("k_escaped") }); sfx("curse"); await wait(3600); return finish(true, "k_w_esc");
      }
      if (G.at === "duel") return finish(true, "k_w_duel");
      if (G.at === "guess") {
        const id = faker(); boxes(); close(t("k_last"), id, { cls: "ponder", mask: false, mood: "evil", sub: t("k_last_d", { a: nm(id) }), extra: `<div class="thought"><i></i><i></i><i></i></div>` }); sfx("turn");
        const said = (await ask("guess", [id], wait))[id] ?? "", ok = guessed(said, G.word, cat().words); lull();
        close(t("k_said", { a: nm(id) }), id, { cls: "drum", mask: false, extra: `<div class="placard">${said ? esc(said) : t("k_noguess")}</div>` }); sfx("drum"); await wait(3000);
        close(t(ok ? "k_right" : "k_wrong"), id, { cls: ok ? "caught" : "right", mask: false, mood: ok ? "evil" : "sad", extra: `<div class="placard ${ok ? "yes" : "no"}">${said ? esc(said) : t("k_noguess")}</div>` }); sfx(ok ? "win" : "nope"); await wait(3000); return finish(ok, ok ? "k_w_guess" : "k_w_caught");
      }
    }
  });
  function finish(won, why) { const f = faker(); G.players.forEach((p) => { p.delta = p.id === f ? (won ? 2 : 0) : won ? 0 : 1; p.pts += p.delta; }); Object.assign(G, { winner: won ? "F" : "P", why, at: "end", shown: false, phase: "podium", who: [], ans: {}, step: G.step + 1 }); K.crown(G.players.filter((p) => p.delta).map((p) => p.id)); K.changed(); ending(); }
  const ending = () => K.play(async (wait) => {
    const f = faker(), won = G.winner === "F"; if (!P(f)) return podium(); snd.playMusic(false); night(false); frame(); boxes(); confetti(); sfx(won ? "curse" : "win"); G.shown = true;
    close(t(won ? "k_fwin" : "k_pwin"), won ? f : null, { cls: won ? "caught final" : "right final", mask: false, mood: "evil", sub: t(G.why, { a: nm(f) }), extra: `${won ? "" : `<div class="crowd">${G.players.filter((p) => p.id !== f).map((p, i) => `<div style="--c:${COLORS[p.col]};--i:${i}">${actor(p.av, { mask: false })}</div>`).join("")}</div>`}<div class="marquee"><small>${t("k_word")}</small><b>${esc(word())}</b></div>` });
    await wait(7500); podium();
  });
  function podium() {
    K.run++; frame(); boxes(); confetti(); const r = [...G.players].sort((a, b) => b.pts - a.pts), pl = (p) => 1 + r.filter((q) => q.pts > p.pts).length, few = r.length < 3;
    K.show(`<h2>${t("k_scores")}</h2><div class="ranks ${r.length > 5 ? "wide" : ""}">${r.map((p, i) => `<div class="rank" style="--c:${COLORS[p.col]};--i:${i}"><i>${pl(p)}</i>${actor(p.av, { mask: false, mood: p.id === faker() ? "evil" : "" })}<b>${esc(p.name)}</b>${p.delta ? `<em>+${p.delta}</em>` : ""}<strong>${p.pts}</strong></div>`).join("")}</div>
      <div class="lob-b"><button class="btn gold" data-again ${few ? "disabled" : ""}>${t("play")}</button><button class="btn" data-lob>${t("newcrew")}</button></div>`, "podium");
    $("[data-again]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby;
  }
  frame();
  if (G.phase === "lobby") { K.lobby(); K.changed(); } else if (G.phase === "podium") G.shown ? podium() : ending(); else show();
}
