import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { ICONS, pic, thief, trio, place } from "./heist-art.js"; import { WORDS } from "./heist-words.js"; import { POLICE, clockFor, MAPS, SIGNS, GRACE, WARN, HOLD, DUCK, make, tap, tryCode, set, view, fresh, help, isTap, total, rightDials, stars } from "./heist-rules.js";
const { sfx } = snd, SHOW = 1100;

export function runHeist(app, room) {
  const best = () => saved.get("hcStars2") ?? {};
  const K = createKit(app, room, {
    app: "heist", min: 2, noBots: true, how: ["hh1", "hh2", "hh3"], option: { key: "map", label: "", values: [1, 2, 3, 4, 5], show: (n) => `${MAPS[n - 1].icon} ${t("m_" + MAPS[n - 1].id)}${best()[n] ? ` <i class="st">${"★".repeat(best()[n])}</i>` : ""}` },
    fresh: { map: 1, was: 1, at: "map", lock: 0, step: 0, puz: null, sid: 0, nth: 0, got: {}, lastN: {}, order: [], loot: 0, oops: 0, cops: 0, left: 0, stars: 0, won: false }, player: {},
    fast: () => K.G.phase === "play", frame, state, act, begin, picked: () => { G.was = G.map; world(); },
  });
  const { G, P } = K; const ui = {}; let ev = null, seq = 0, fb = {}, touches = {}, ducked = {}, demo = 0, flash = "", next = "freeze", drawn = "";
  G.was ??= 1; G.map = MAPS[G.map - 1] ? G.map : 1; const M = () => MAPS[(G.was || 1) - 1] ?? MAPS[0], money = (n) => "$" + n.toLocaleString("en-US"), word = (k) => WORDS[getLang()][k], steps = () => M().locks.reduce((n, l) => n + l.length - 1, 0);
  const lock = () => M().locks[G.lock] ?? M().locks[0], lockName = (i = G.lock) => t(`m_${M().id}_${i + 1}`), scene = () => M().id;
  function state() {
    const on = G.phase === "play" && G.at === "step" && G.puz, now = Date.now(), s = G.puz;
    return { sid: G.sid, map: M().id, icon: M().icon, name: t("m_" + M().id), nextName: t("m_" + (MAPS[G.map - 1] ?? MAPS[0]).id), lockName: lockName(), lockIcon: lock()[0], chain: lock().length - 1, step: G.step + 1, kind: on ? s.kind : null, open: !!(on && s.done), help: on ? s.help : 0, loot: G.loot, stars: G.stars, won: G.won,
      ev: ev ? { n: ev.n, kind: ev.kind, left: Math.max(0, ev.end - now) } : null,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, got: G.got[p.id] ?? 0, fb: fb[p.id] ?? null, touch: touches[p.id] ?? 0, duck: ducked[p.id] ?? 0, view: on && G.order.includes(p.id) ? view(s, p.id) : null })) };
  }
  function begin() { Object.assign(G, { round: 1, was: G.map, at: "map", lock: 0, step: 0, puz: null, nth: 0, loot: 0, oops: 0, cops: 0, left: 0, stars: 0, won: false, phase: "intro", order: shuffle(G.players.map((p) => p.id)) }); show(); }

  /* drawing */
  function frame() {
    if (G.phase === "lobby") Object.assign(G, { was: G.map, lock: 0, step: 0, loot: 0 });
    app.className = "stage caper"; app.innerHTML = `<div class="place"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="cash"></div></div><div class="time4" hidden><b></b><span></span></div><div class="gang"></div><section class="plan" hidden></section><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["time4", "place", "isl", "caption", "cash", "gang", "plan"]) ui[k] = $("." + k, app); K.tools(); drawn = ""; if (G.phase === "lobby") world();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  function gang() { ui.gang.className = "gang n" + G.players.length; ui.gang.innerHTML = G.players.map((p, i) => `<div class="thief" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--d:${-i * 0.17}s"><div class="coon">${thief(COLORS[p.col])}</div><b>${esc(p.name)}</b></div>`).join(""); }
  function world() {
    const id = scene(); if (drawn !== id + getLang()) { drawn = id + getLang(); ui.place.innerHTML = place(id); }
    const n = G.players.length, wide = n * (n > 5 ? 7.6 : 10.5), before = M().locks.slice(0, G.lock).reduce((x, l) => x + l.length - 1, 0) + G.step; ui.gang.style.left = `calc(var(--u)*${(3 + (before / steps()) * Math.max(4, 80 - wide)).toFixed(1)})`;
    ui.cash.textContent = money(G.loot); ui.isl.textContent = G.phase === "lobby" ? "" : `${M().icon} ${t("m_" + M().id)}`;
  }
  const clock = () => { const s = Math.max(0, Math.ceil(G.left / 1000)); ui.time4.hidden = false; ui.time4.className = "time4" + (s <= 20 ? " low4" : ""); $("b", ui.time4).textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; $("span", ui.time4).innerHTML = Array.from({ length: POLICE }, (_, i) => `<i class="${i < G.cops ? "on" : ""}">🚓</i>`).join(""); };
  const slots = (s, face) => s.seq.map((k, i) => `<div class="slot ${i < s.at ? "ok" : i === s.at ? "cur3" : ""}"><b>${i + 1}</b>${face(k, i)}</div>`).join('<i class="arr">›</i>');
  function visual(s) {
    const open = (k, i) => (i < s.at || (s.help && i === s.at) ? `${pic(k)}<span>${esc(word(k))}</span>` : "<em>?</em>");
    if (s.kind === "order") return `<div class="slots c${s.seq.length}">${slots(s, open)}</div>`;
    if (s.kind === "memory") { const i = Math.floor((Date.now() - demo) / SHOW); return i < s.seq.length ? `<div class="flash" data-demo="${i}">${i < 0 ? `<em>👀</em>` : `<b>${i + 1}</b><div data-k="${s.seq[i]}">${pic(s.seq[i])}</div><span>${esc(word(s.seq[i]))}</span>`}</div>` : `<div class="slots c${s.seq.length}">${slots(s, open)}</div>`; }
    if (s.kind === "wires") return `<div class="cuts">${s.wires.map((k) => `<div class="${s.seq.indexOf(k) < s.at ? "snip" : ""} ${s.help && s.seq[s.at] === k ? "tip2" : ""}">${pic(k)}</div>`).join("")}</div><div class="lamps">${s.seq.map((_, i) => `<i class="${i < s.at ? "on" : ""}"></i>`).join("")}</div>`;
    if (s.kind === "code") return `<div class="digits">${s.code.map((d, i) => { const v = s.done || (s.help && i === 0) ? d : s.tries?.[i]; return `<div class="${v === undefined ? "" : +v === d ? "ok" : "off"}"><small>${i + 1}</small>${v ?? "?"}</div>`; }).join("")}</div>`;
    if (s.kind === "dials") { const all = Object.keys(s.goal), n = rightDials(s); return `<div class="dialrow">${all.map((l, i) => `<div><span>${l}</span>${s.help && i === 0 ? `<u>${SIGNS[s.goal[l]]}</u>` : ""}</div>`).join("")}</div><div class="lamps">${all.map((_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div><p class="big3">${t("h_right", { a: n, b: all.length })}</p>`; }
    if (s.kind === "scale") { const n = total(s), d = Math.max(-1, Math.min(1, (n - s.goal) / s.goal)); return `<div class="scale ${n === s.goal ? "ok" : ""}"><div class="beam" style="transform:rotate(${(d * 7).toFixed(1)}deg)"><div>🎯<b>${s.goal}</b></div><div>⚖️<b>${n}</b></div></div><p class="big3">${n === s.goal ? t("h_even") : n < s.goal ? t("h_add", { n: s.goal - n }) : t("h_less", { n: n - s.goal })}${s.help ? ` · ${t("h_use", { n: s.used })}` : ""}</p></div>`; }
    if (s.kind === "common") { const v = Object.values(s.val), n = v.filter((x) => x !== "").length, few = s.help ? shuffle([s.goal, ...shuffle([...new Set(Object.values(s.cells).flat())].filter((k) => k !== s.goal), seeded(G.sid)).slice(0, 2)], seeded(G.sid + 1)) : []; return `<div class="picked">${v.map((_, i) => `<div class="${s.done ? "ok" : i < n ? "in" : ""}">${s.done ? pic(s.goal) : i < n ? "✔" : "?"}</div>`).join("")}</div>${few.length && !s.done ? `<div class="few3"><span>${t("h_oneof")}</span>${few.map(pic).join("")}</div>` : `<p class="big3">${t("h_chose", { a: n, b: v.length })}</p>`}`; }
    return `<div class="maze" style="--w:${s.w}">${Array.from({ length: s.w * s.h }, (_, i) => `<div class="${s.seen.includes(i) || (s.help && s.traps.includes(i)) ? "trap" : ""} ${i === s.start ? "home2" : ""}">${i === s.pos ? "🦝" : i === s.goal ? "🏁" : s.seen.includes(i) || (s.help && s.traps.includes(i)) ? "🚨" : ""}</div>`).join("")}</div>`;
  }
  // The same "random" picks every time the panel is redrawn.
  const seeded = (n) => { let x = n % 2147483647 || 1; return () => ((x = (x * 48271) % 2147483647) - 1) / 2147483646; };
  function board() {
    const s = G.puz, l = lock(); if (!s) return; ui.plan.hidden = false; ui.plan.className = `plan k-${s.kind} ${s.done ? "won2" : ""}`;
    ui.plan.innerHTML = `<header><div class="obj">${l[0]}</div><h2>${esc(lockName())}</h2><ol>${l.slice(1).map((k, i) => `<li class="${i < G.step || (i === G.step && s.done) ? "ok" : i === G.step ? "cur3" : ""}"><b>${i < G.step || (i === G.step && s.done) ? "✔" : i + 1}</b>${t("h_" + k)}</li>`).join("")}</ol></header><p class="todo">${flash || t(`h_${s.kind}_d`)}</p><div class="vis">${visual(s)}</div>${s.done ? "" : `<button class="btn hint">${t(s.help ? "h_skip" : "h_hint")}</button>`}`;
    const b = $(".hint", ui.plan); if (b) b.onclick = () => ask();
  }
  let flashT = 0; const note = (h, bad) => { flash = `<span class="${bad ? "bad" : "good"}">${h}</span>`; clearTimeout(flashT); flashT = setTimeout(() => { flash = ""; if (G.at === "step" && G.phase === "play" && !K.over) board(); }, 2600); };
  function ask() { const s = G.puz; if (!s || s.done || G.at !== "step" || G.phase !== "play") return; G.oops++; help(s); if (s.kind === "memory") demo = Date.now(); sfx("split"); if (!s.done) note(`💡 ${t("h_look")}`); board(); K.changed(); }

  /* what phones do */
  function act(id, a) {
    if (a.kind === "help") { if (id === K.captain() && a.to === String(G.sid) && a.n > (G.lastN[id + "h"] ?? 0)) { G.lastN[id + "h"] = a.n; ask(); } if (a.say) act(id, { ...a, kind: "do" }); return; }
    if (a.kind === "sneak") { if (!ev || a.to !== String(ev.n)) return; if (ev.kind === "duck" && a.k === 1 && !ev.ok.includes(id)) { ev.ok.push(id); ducked[id] = ev.n; man(id)?.classList.add("down"); sfx("lock"); K.changed(); } if (ev.kind === "freeze" && a.k === 2 && Date.now() > ev.warn && !ev.bad.includes(id)) { ev.bad.push(id); touches[id] = ev.n; sfx("nope"); K.changed(); } return; }
    const s = G.puz; if (a.kind !== "do" || G.phase !== "play" || G.at !== "step" || !s || s.done || a.to !== String(G.sid) || a.n <= (G.lastN[id] ?? 0) || !G.order.includes(id)) return; G.lastN[id] = a.n;
    let r = null, key = "";
    if (isTap(s.kind)) {
      const m = fresh(a.say, G.got[id] ?? 0); if (!m) return; G.got[id] = m.count;
      if (s.kind === "code") { key = m.taps; r = tryCode(s, id, String(a.say).split(":")[1]); } else for (const ch of m.taps) { const x = tap(s, id, ch); if (x) { r = x; key = ch; } if (x === "done") break; }
    } else r = set(s, id, a.say);
    if (r === "again") { demo = Date.now() - 100; board(); r = null; }
    if (r) { fb[id] = { n: ++seq, ok: r !== "bad", key }; if (r === "bad") { if (s.kind !== "common") G.oops++; sfx("tap"); note(t(`h_${s.kind}_no`), true); } else if (r === "good") { sfx("lock"); if (isTap(s.kind) && s.kind !== "maze") note(t("h_good")); } board(); }
    K.changed();
  }
  const man = (id) => $$(".thief", ui.gang).find((e) => e.dataset.id === id);

  /* the show. G.at says where to pick up again if the big screen reloads. */
  const show = () => K.play(async (wait) => {
    frame(); gang(); world(); snd.playMusic("calm");
    for (;;) {
      if (G.at === "map") {
        G.phase = "intro"; world(); say(""); K.changed(); sfx("horn");
        K.show(`<div class="job2"><small>${t("h_job", { n: G.was })}</small><h2>${M().icon} ${t("m_" + M().id)}</h2><p>${t(`m_${M().id}_d`)}</p><ul>${M().locks.map((l, i) => `<li>${l[0]} ${esc(lockName(i))}</li>`).join("")}</ul></div>`, "mapin"); await wait(7000); K.show(""); G.at = "lock";
      }
      if (G.at === "lock") {
        if (G.lock >= M().locks.length) return podium(true);
        G.phase = "intro"; G.step = 0; G.puz = null; ui.plan.hidden = true; world(); say(""); K.changed(); sfx("throw");
        K.show(`<div class="banner lockin"><div class="obj">${lock()[0]}</div><h2>${esc(lockName())}</h2><div class="steps3">${lock().slice(1).map((k, i) => `<span><b>${i + 1}</b>${t("h_" + k)}</span>`).join("<i>➜</i>")}</div></div>`, "intro"); await wait(3800); K.show(""); G.at = "step";
      }
      if (G.at === "step") {
        const kinds = lock().slice(1);
        if (!G.puz) { G.puz = make(kinds[G.step], G.order, G.nth++, G.was - 1, ICONS); G.sid = 1 + Math.floor(Math.random() * 1e9); G.lastN = {}; G.got = {}; fb = {}; flash = ""; G.left = clockFor(kinds[G.step]); }
        G.phase = "play"; demo = Date.now() + 1500; world(); say(""); board(); clock(); K.changed(); let was = -2, seenAt = Date.now();
        while (!G.puz.done) { await wait(120); const now = Date.now(), sec = Math.ceil(G.left / 1000);
          // The pictures of the memory puzzle don't use up any time, and neither does a big screen that was asleep.
          if (G.puz.kind !== "memory" || now - demo > SHOW * G.puz.seq.length) G.left -= Math.min(1000, now - seenAt); seenAt = now; if (Math.ceil(G.left / 1000) !== sec) { clock(); if (G.left < 10000 && G.left > 0) sfx("tick"); }
          if (G.left <= 0) { G.cops++; sfx("horn"); if (G.cops >= POLICE) { ui.time4.hidden = true; return podium(true); } G.left = clockFor(G.puz.kind); note(`🚓 ${t("h_time")}`, true); clock(); board(); K.changed(); }
          if (G.puz.kind === "memory") { const i = Math.min(G.puz.seq.length, Math.floor((Date.now() - demo) / SHOW)); if (i !== was) { was = i; if (i >= 0 && i < G.puz.seq.length) sfx("tap"); board(); } } }
        ui.time4.hidden = true; flash = ""; clearTimeout(flashT); G.loot += M().pay; const last = G.step + 1 >= kinds.length; ui.cash.textContent = money(G.loot); board(); sfx(last ? "win" : "coin"); $(".todo", ui.plan).innerHTML = `<span class="good">${last ? t("h_opened", { a: esc(lockName()) }) : t("h_stepok")} +${money(M().pay)}</span>`; K.changed(); if (last) app.classList.add("party2"); await wait(last ? 3400 : 2300); app.classList.remove("party2");
        G.puz = null; G.step++; if (G.step >= kinds.length) { G.step = 0; G.lock++; G.at = G.lock < M().locks.length && G.lock % 2 === 0 ? "event" : "lock"; ui.plan.hidden = true; } world();
      }
      if (G.at === "event") {
        G.phase = "play"; ui.plan.hidden = true; const kind = next, now = Date.now(); next = kind === "freeze" ? "duck" : "freeze"; ev = { n: ++seq + 1000, kind, warn: now + WARN, end: kind === "freeze" ? now + WARN + HOLD : now + DUCK, ok: [], bad: [] };
        say(t(kind === "freeze" ? "h_freeze" : "h_hide")); app.classList.add("ev-" + kind); sfx("throw"); K.changed();
        while (Date.now() < ev.end + GRACE && !(kind === "duck" && G.players.every((p) => ev.ok.includes(p.id)))) await wait(120);
        const bad = kind === "freeze" ? ev.bad : G.players.filter((p) => !ev.ok.includes(p.id)).map((p) => p.id); ev = null; app.classList.remove("ev-freeze", "ev-duck"); $$(".down", app).forEach((e) => e.classList.remove("down"));
        if (!bad.length) { G.loot += M().pay; say(`${t("h_safe")} +${money(M().pay)}`); sfx("coin"); } else { say(t("h_seen", { a: K.names(bad) })); sfx("tap"); } G.at = "lock"; world(); K.changed(); await wait(2600);
      }
    }
  });
  function podium(isNew) {
    if (isNew && G.cops >= POLICE) { G.won = false; G.stars = 0; G.map = G.was; } else if (isNew) { G.won = true; G.stars = Math.max(1, stars(G.oops, steps()) - G.cops); const b = best(); b[G.was] = Math.max(b[G.was] ?? 0, G.stars); saved.set("hcStars2", b); G.map = (G.was % MAPS.length) + 1; }
    G.phase = "podium"; if (G.won) K.crown(G.players.map((p) => p.id)); G.puz = null; ev = null; frame(); ui.place.innerHTML = place("roof"); gang(); ui.gang.hidden = true; K.changed(); snd.playMusic(false); sfx(G.won ? "win" : "crash");
    if (!G.won) { K.show(`<div class="verdict haul"><div class="rac sad4">${trio()}</div><h2>🚓 ${t("h_busted")}</h2><p class="big3">${t("h_busted2")}</p><p class="sum">${money(G.loot)}</p><div class="lob-b"><button class="btn gold" data-next>${t("h_retry")}</button><button class="btn" data-lob>${t("newcrew")}</button></div></div>`, "podium"); $("[data-next]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby; return; }
    K.show(`<div class="verdict haul won"><div class="rac">${trio()}</div><h2>${t("h_win")}</h2><p class="stars3">${[1, 2, 3].map((n) => `<i class="${n <= G.stars ? "on" : ""}">★</i>`).join("")}</p><p class="sum">${money(G.loot)}</p><p>${M().prize} ${t(`m_${M().id}_p`)}</p>
      <div class="lob-b"><button class="btn gold" data-next>${t("h_nextmap", { a: `${MAPS[G.map - 1].icon} ${t("m_" + MAPS[G.map - 1].id)}` })}</button><button class="btn" data-again>${t("h_again")}</button><button class="btn" data-lob>${t("newcrew")}</button></div></div>`, "podium");
    $("[data-next]").onclick = () => K.start(); $("[data-again]").onclick = () => { G.map = G.was; K.start(); }; $("[data-lob]").onclick = K.toLobby;
  }
  frame(); gang(); world();
  if (G.phase === "lobby") { G.was = G.map; world(); K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else { if (!G.puz && G.at === "step") G.at = "lock"; show(); }
}
