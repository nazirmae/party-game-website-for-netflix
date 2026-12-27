import { t, getLang } from "./i18n.js"; import { $, $$, esc, COLORS, saved } from "./util.js"; import * as snd from "./sound.js"; import { createKit } from "./kit.js"; import { shuffle } from "./rules.js";
import { ICONS, pic, thief, trio, place } from "./heist-art.js"; import { WORDS } from "./heist-words.js"; import { toon, person, ride, pipe } from "./heist-toons.js"; import { story, LOOK } from "./heist-story.js"; import { MORE, PEOPLE, GIFTS, LANES, flow, lit } from "./heist-more.js"; import { POLICE, SLIP, LIVE, tick, clockFor, MAPS, SIGNS, GRACE, WARN, HOLD, DUCK, make, tap, tryCode, set, view, fresh, help, isTap, total, rightDials, stars } from "./heist-rules.js";
const { sfx } = snd, SHOW = 1100;

export function runHeist(app, room) {
  const best = () => saved.get("hcStars2") ?? {};
  const K = createKit(app, room, {
    app: "heist", min: 2, noBots: true, how: ["hh1", "hh2", "hh3"], option: { key: "map", label: "", values: [1, 2, 3, 4, 5], show: (n) => `${MAPS[n - 1].icon} ${story(MAPS[n - 1].id).n}${best()[n] ? ` <i class="st">${"★".repeat(best()[n])}</i>` : ""}` },
    fresh: { map: 1, was: 1, at: "map", lock: 0, step: 0, puz: null, sid: 0, nth: 0, got: {}, lastN: {}, order: [], loot: 0, oops: 0, cops: 0, left: 0, stars: 0, won: false, base: 0, again: 0 }, player: {},
    fast: () => K.G.phase === "play", frame, state, act, begin, picked: () => { G.was = G.map; world(); },
  });
  const { G, P } = K; const ui = {}; let ev = null, seq = 0, fb = {}, touches = {}, ducked = {}, demo = 0, flash = "", cam = 0, cams = 0, next = "freeze", drawn = "";
  G.was ??= 1; G.map = MAPS[G.map - 1] ? G.map : 1; const M = () => MAPS[(G.was || 1) - 1] ?? MAPS[0], money = (n) => "$" + n.toLocaleString("en-US"), word = (k) => WORDS[getLang()][k], steps = () => M().locks.reduce((n, l) => n + l.length - 1, 0);
  const lock = () => M().locks[G.lock] ?? M().locks[0], lockName = (i = G.lock) => story(M().id).parts[i] ?? "", nth = () => G.lock * 2 + G.step, task = (i = nth()) => story(M().id).z[i] ?? ["", ""], look = () => LOOK[M().id + (nth() + 1)] ?? {}, scene = () => M().id + (G.phase === "lobby" ? 1 : Math.min(4, G.lock + 1));
  function state() {
    const on = G.phase === "play" && G.at === "step" && G.puz, now = Date.now(), s = G.puz;
    return { sid: G.sid, map: M().id, icon: M().icon, name: story(M().id).n, nextName: story((MAPS[G.map - 1] ?? MAPS[0]).id).n, lockName: G.at === "lock" ? lockName() : task()[0], lockIcon: lock()[0], chain: lock().length - 1, step: G.step + 1, kind: on ? s.kind : null, open: !!(on && s.done), help: on ? s.help : 0, loot: G.loot, stars: G.stars, won: G.won,
      ev: ev ? { n: ev.n, kind: ev.kind, left: Math.max(0, ev.end - now) } : null,
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, got: G.got[p.id] ?? 0, fb: fb[p.id] ?? null, touch: touches[p.id] ?? 0, duck: ducked[p.id] ?? 0, view: on && G.order.includes(p.id) ? view(s, p.id) : null })) };
  }
  function begin() { const back = G.phase === "podium" && !G.won && G.lock < 4 ? G.lock : 0; Object.assign(G, { round: 1, was: G.map, at: back ? "lock" : "map", lock: back, step: 0, puz: null, nth: G.nth ?? 0, loot: back ? G.base : 0, again: back || (G.phase === "podium" && !G.won) ? 1 : 0, oops: 0, cops: 0, left: 0, stars: 0, won: false, phase: "intro", order: shuffle(G.players.map((p) => p.id)) }); show(); }

  /* drawing */
  function frame() {
    if (G.phase === "lobby") Object.assign(G, { was: G.map, lock: 0, step: 0, loot: 0 });
    app.className = "stage caper"; app.innerHTML = `<div class="place"></div><div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="cash"></div></div><div class="time4" hidden><b></b><span></span></div><div class="gang"></div><div class="cameo"></div><div class="hz-red"></div><section class="plan" hidden></section><div class="fx"></div><div class="overlay" hidden></div>`;
    for (const k of ["time4", "place", "isl", "caption", "cash", "gang", "plan", "cameo"]) ui[k] = $("." + k, app); K.tools(); drawn = ""; if (G.phase === "lobby") world();
  }
  const say = (h) => { ui.caption.innerHTML = h ? `<p>${h}</p>` : ""; };
  function gang() { ui.gang.className = "gang n" + G.players.length; ui.gang.innerHTML = G.players.map((p, i) => `<div class="thief" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--d:${-i * 0.17}s"><div class="coon">${thief(COLORS[p.col])}</div><b>${esc(p.name)}</b></div>`).join(""); }
  function world() {
    const id = scene(); if (drawn !== id + getLang()) { drawn = id + getLang(); ui.place.innerHTML = place(id); }
    const n = G.players.length, wide = n * (n > 5 ? 7.6 : 10.5); ui.gang.style.left = `calc(var(--u)*${(3 + (G.phase === "lobby" ? 0 : Math.min(1, G.step) * 0.8 + (G.phase === "play" ? 0.2 : 0)) * Math.max(4, 92 - wide)).toFixed(1)})`;
    ui.cash.textContent = money(G.loot); ui.isl.textContent = G.phase === "lobby" ? "" : `${M().icon} ${story(M().id).n}`;
  }
  const clock = () => { const s = Math.max(0, Math.ceil(G.left / 1000)); ui.time4.hidden = false; ui.time4.className = "time4" + (s <= 20 ? " low4" : ""); app.classList.toggle("hz-hurry", s <= 15 && s > 0); $("b", ui.time4).textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; $("span", ui.time4).innerHTML = Array.from({ length: POLICE }, (_, i) => `<i class="${i < G.cops ? "on" : ""}">🚓</i>`).join(""); };
  const slip = () => { G.left -= SLIP; ui.time4.insertAdjacentHTML("beforeend", `<em>${t("h_slip")}</em>`); const e = ui.time4.lastElementChild; setTimeout(() => e.remove(), 1100); clock(); app.classList.remove("hz-shake"); void app.offsetWidth; app.classList.add("hz-shake"); };
  // Somebody famous peeks in from the side, says their line and leaves.
  const peek = (who, line, side) => { ui.cameo.className = "cameo " + side; ui.cameo.innerHTML = `<p>${esc(line)}</p><div>${toon(who)}</div>`; };
  function hello() { const c = story(M().id).c, [who, line] = c[cams++ % c.length]; peek(who, line, cams % 2 ? "hz-r" : "hz-l"); cam = Date.now() + 15000; setTimeout(() => { if (ui.cameo.firstChild) ui.cameo.classList.add("hz-bye"); }, 5600); }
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
    if (s.kind !== "maze") return visual2(s);
    return `<div class="maze" style="--w:${s.w}">${Array.from({ length: s.w * s.h }, (_, i) => `<div class="${s.seen.includes(i) || (s.help && s.traps.includes(i)) ? "trap" : ""} ${i === s.start ? "home2" : ""}">${i === s.pos ? "🦝" : i === s.goal ? "🏁" : s.seen.includes(i) || (s.help && s.traps.includes(i)) ? "🚨" : ""}</div>`).join("")}</div>`;
  }
  const lamps = (n, on) => `<div class="lamps">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? "on" : ""}"></i>`).join("")}</div>`, chose = (s, ids = Object.keys(s.val)) => `<p class="hz-chose">${t("h_chose", { a: ids.filter((x) => s.val[x] !== "").length, b: ids.length })}</p>`;
  function visual2(s) {
    const L = look(), done = (i) => i < s.at || s.done;
    if (s.kind === "suspect") return `<div class="hz-crowd" style="--n:${s.people.length / 2}">${s.people.map((p, i) => `<div class="${s.done && i === s.goal ? "ok" : s.out.includes(i) || s.done ? "out" : ""}">${person(p, L.base)}<b>${i + 1}</b></div>`).join("")}</div>${s.done ? "" : chose(s)}`;
    if (s.kind === "quiz") { const at = Math.min(s.at, s.ask.length - 1); return `<div class="hz-ask"><div class="hz-who">${toon(L.asks ?? "guard")}</div><div><p class="hz-say">${t("h_brings", { a: `<u>${PEOPLE[s.ask[at]]}</u>` })}</p><div class="hz-opts">${GIFTS.map((x, i) => `<span class="${s.out.includes(i) ? "out" : s.done && i === s.ans[at] ? "ok" : ""}">${x}</span>`).join("")}</div></div></div>${lamps(s.ask.length, s.at)}${s.done ? "" : chose(s)}`; }
    if (s.kind === "mime") { const now = s.rounds[Math.min(s.at, s.rounds.length - 1)], ids = s.ids.filter((x) => x !== now.by); return `<div class="hz-stage"><div class="coon">${thief(COLORS[P(now.by)?.col ?? 0])}</div><span>${s.done ? now.goal : "🎭"}</span></div>${lamps(s.rounds.length, s.at)}${s.done ? "" : chose(s, ids)}`; }
    if (s.kind === "diff") return `<div class="hz-wall" style="--w:${s.w}">${s.fake.map((k, i) => { const ok = s.hit.includes(i); return `<div class="${ok ? "ok" : s.tip?.includes(i) ? "tip2" : ""}">${pic(ok ? s.real[i] : k)}<b>${i + 1}</b></div>`; }).join("")}</div>${lamps(s.bad.length, s.hit.length)}`;
    if (s.kind === "count") { const k = s.ask[Math.min(s.at, s.ask.length - 1)]; return `<p class="hz-q">${t("h_howmany", { a: `<u>${k}</u>` })}</p><div class="digits"><div class="${s.done ? "ok" : s.tries !== null ? "off" : ""}">${s.done ? MORE.count.total(s, k) : s.tries ?? "?"}</div></div>${s.tip ? `<p class="big3">${t("h_between", { a: s.tip[0], b: s.tip[1] })}</p>` : lamps(s.ask.length, s.at)}`; }
    if (s.kind === "lasers") return `<div class="hz-bulbs">${s.on.map((x, i) => `<div class="${x ? "on" : ""}"><b>${i + 1}</b></div>`).join("")}</div><p class="big3">${s.done ? t("h_even") : `💡 ${lit(s)}`}</p>`;
    if (s.kind === "pipes") { const f = flow(s), mine = Object.values(s.mine).flat(), [a, b] = L.ends ?? ["🚰", "🏁"], end = (e, r) => `<div class="hz-end">${Array.from({ length: s.h }, (_, y) => `<span>${y === r ? e : ""}</span>`).join("")}</div>`; return `<div class="hz-pipes">${end(a, s.from)}<div class="hz-grid" style="--w:${s.w}">${s.tiles.map((m, i) => `<div class="${mine.includes(i) ? "" : "dim"} ${f.wet.includes(i) ? "wet" : ""}">${pipe(m, f.wet.includes(i) ? L.flow ?? "#4aa8ff" : undefined)}${mine.includes(i) ? `<b>${i + 1}</b>` : ""}</div>`).join("")}</div>${end(f.out ? `<i class="hz-on">${b}</i>` : b, s.to)}</div>`; }
    if (s.kind === "cipher") return `<div class="hz-code n${s.seq.length}">${s.seq.map((l, i) => `<div class="${done(i) ? "ok" : i === s.at ? "cur3" : ""}"><span>${s.sign[l]}</span><b>${done(i) ? l : "?"}</b></div>`).join("")}</div>`;
    if (s.kind === "clap") return `<div class="hz-clap"><div class="hz-sign"></div><div class="hz-who"></div><div class="hz-bar"><i></i><span>🦝</span><b>🏁</b></div></div>`;
    if (s.kind === "carry") return `<div class="hz-carry"><div class="hz-tray"><span>${L.load ?? "🔴"}</span><i></i></div><p class="big3"></p><div class="hz-bar"><i></i><span>🦝</span><b>🏁</b></div></div>`;
    if (s.kind === "sync") return `<div class="hz-sync"><div class="hz-pic"></div><div><p class="hz-q"></p><div class="hz-win"><i></i></div><div class="hz-hits"></div></div></div><div class="hz-l"></div>`;
    return `<div class="hz-road r-${L.ride ?? "limo"}"><div class="hz-lanes">${Array.from({ length: LANES }, (_, i) => `<b>${i + 1}</b>`).join("")}</div><div class="hz-junk"></div><div class="hz-car">${ride(L.ride ?? "limo")}</div><div class="hz-fog"></div></div><div class="hz-win"><i></i></div>`;
  }
  // The ones that move: only what changed is touched, so nothing jumps.
  function live(s) {
    const e = (q) => $(q, ui.plan), put = (q, h) => { const x = e(q); if (x && x.dataset.h !== h) { x.dataset.h = h; x.innerHTML = h; } }, L = look(); if (!e(".vis")?.firstChild) return;
    const bar = (v) => { const p = Math.min(1, v) * 100; e(".hz-bar i").style.width = p + "%"; e(".hz-bar span").style.left = p + "%"; };
    if (s.kind === "clap") { const go = s.go || s.done, seen = L.move === "look" ? go : !go, start = s.first === undefined; bar(s.n / s.need); e(".hz-clap").className = "hz-clap " + (start ? "" : go ? "go" : "stop"); put(".hz-sign", start ? t("h_ready") : t(go ? "h_go" : "h_stop")); put(".hz-who", toon(L.who ?? "guard", seen || start ? { mood: undefined } : L.who === "raul" ? { mood: "sleep" } : { back: true })); }
    if (s.kind === "carry") { bar(s.go); e(".hz-tray").style.transform = `translateX(${s.tilt * 26}%) rotate(${s.tilt * 32}deg)`; e(".hz-tray").classList.toggle("bad", Math.abs(s.tilt) > 0.62); const n = e(".big3"); n.textContent = Math.abs(s.tilt) > 0.3 ? t("h_lean", { a: t(s.tilt > 0 ? "h_left" : "h_right2") + (s.tilt > 0 ? " ⬅️" : " ➡️") }) : "👌"; }
    if (s.kind === "sync") { const at = Math.min(s.at, s.seq.length - 1), off = s.lock > 0 && !s.done; put(".hz-pic", off ? `<em>👀</em>` : `${pic(s.seq[at])}<b>${esc(word(s.seq[at]))}</b>`); const n = MORE.sync.need({ ...s, at }); put(".hz-q", off ? t("h_ready") : t("h_need", { n })); put(".hz-hits", Array.from({ length: n }, (_, i) => `<i class="${i < s.hit.length || s.done ? "on" : ""}"></i>`).join("")); e(".hz-win i").style.width = (s.open / s.span) * 100 + "%"; put(".hz-l", lamps(s.seq.length, s.at)); }
    if (s.kind === "drive") {
      const junk = L.junk ?? ["🚧"], at = (r, l) => junk[(r * 3 + l) % junk.length]; e(".hz-car").style.top = (s.lane / LANES) * 100 + "%"; e(".hz-win i").style.width = Math.min(100, (s.wait / s.pace) * 100) + "%";
      const cells = []; for (let c = 0; c < 6; c++) { const row = s.pos - 1 + c; if (row < 0) continue; if (row === s.n) cells.push(`<b class="hz-goal" style="left:${(c / 6) * 100}%"></b>`); if (c < 2 || s.help) for (const l of s.rows[row] ?? []) cells.push(`<span style="left:${(c / 6) * 100}%;top:${(l / LANES) * 100}%">${at(row, l)}</span>`); }
      if (s.crash && s.wait > 3600) cells.push(`<span class="hz-boom" style="left:${100 / 6}%;top:${(s.crash[1] / LANES) * 100}%">💥</span>`); put(".hz-junk", cells.join("")); put(".hz-fog", s.help ? "" : `<em>?</em><em>?</em><em>?</em>`); const f = e(".hz-fog"); f.hidden = !!s.help; f.dataset.left = `🏁 ${Math.max(0, s.n - s.pos)}`;
    }
  }
  // The same "random" picks every time the panel is redrawn.
  const seeded = (n) => { let x = n % 2147483647 || 1; return () => ((x = (x * 48271) % 2147483647) - 1) / 2147483646; };
  const howto = (s) => (s.kind === "mime" ? t("h_mime_d", { a: K.nm(s.rounds[Math.min(s.at, s.rounds.length - 1)].by) }) : t(`h_${s.kind}_d`));
  function board() {
    const s = G.puz, l = lock(); if (!s) return; const key = [G.sid, s.done, s.help, getLang()].join(); ui.plan.hidden = false;
    if (LIVE.includes(s.kind) && ui.plan.dataset.key === key && ui.plan.firstChild) { $(".todo", ui.plan).innerHTML = flash || howto(s); return live(s); } ui.plan.dataset.key = key;
    ui.plan.className = `plan k-${s.kind} ${s.done ? "won2" : ""}`;
    ui.plan.innerHTML = `<header><div class="obj">${l[0]}</div><h2>${esc(task()[0])}</h2><ol>${l.slice(1).map((k, i) => `<li class="${i < G.step || (i === G.step && s.done) ? "ok" : i === G.step ? "cur3" : ""}"><b>${i < G.step || (i === G.step && s.done) ? "✔" : G.lock * 2 + i + 1}</b>${t("h_" + k)}</li>`).join("")}</ol></header><p class="todo">${flash || howto(s)}</p><div class="vis">${visual(s)}</div>${s.done ? "" : `<button class="btn hint">${t(s.help ? "h_skip" : "h_hint")}</button>`}`; if (LIVE.includes(s.kind)) live(s);
    const b = $(".hint", ui.plan); if (b) b.onclick = () => ask();
  }
  let flashT = 0; const note = (h, bad) => { flash = `<span class="${bad ? "bad" : "good"}">${h}</span>`; clearTimeout(flashT); flashT = setTimeout(() => { flash = ""; if (G.at === "step" && G.phase === "play" && !K.over) board(); }, 2600); };
  function ask() { const s = G.puz; if (!s || s.done || G.at !== "step" || G.phase !== "play") return; G.oops++; help(s); G.left -= SLIP; if (s.kind === "memory") demo = Date.now(); sfx("split"); if (!s.done) note(`💡 ${t(s.kind === "lasers" ? "h_pressed" : "h_look")}`); board(); K.changed(); }

  /* what phones do */
  function act(id, a) {
    if (a.kind === "help") { if (id === K.captain() && a.to === String(G.sid) && a.n > (G.lastN[id + "h"] ?? 0)) { G.lastN[id + "h"] = a.n; ask(); } if (a.say) act(id, { ...a, kind: "do" }); return; }
    if (a.kind === "sneak") { if (!ev || a.to !== String(ev.n)) return; if (ev.kind === "duck" && a.k === 1 && !ev.ok.includes(id)) { ev.ok.push(id); ducked[id] = ev.n; man(id)?.classList.add("down"); sfx("lock"); K.changed(); } if (ev.kind === "freeze" && a.k === 2 && Date.now() > ev.warn && !ev.bad.includes(id)) { ev.bad.push(id); touches[id] = ev.n; sfx("nope"); K.changed(); } return; }
    const s = G.puz; if (a.kind !== "do" || G.phase !== "play" || G.at !== "step" || !s || s.done || a.to !== String(G.sid) || a.n <= (G.lastN[id] ?? 0) || !G.order.includes(id)) return; G.lastN[id] = a.n;
    let r = null, key = ""; const at0 = s.at;
    if (isTap(s.kind)) {
      const m = fresh(a.say, G.got[id] ?? 0); if (!m) return; G.got[id] = m.count;
      if (s.kind === "code" || s.kind === "count") { key = m.taps; r = tryCode(s, id, String(a.say).split(":")[1]); } else for (const ch of m.taps) { const x = tap(s, id, ch); if (x) { r = x; key = ch; } if (x === "done") break; }
    } else r = set(s, id, a.say);
    if (r === "again") { demo = Date.now() - 100; board(); r = null; }
    const right = s.at > at0 || (s.kind === "diff" && r !== "bad"); if (r === "turn") { sfx("tap"); board(); return; } if (r === null && LIVE.includes(s.kind)) return;
    if (r) { if (r === "bad" || right || s.kind === "maze") fb[id] = { n: ++seq, ok: r !== "bad", key }; if (r === "bad") { if (s.kind !== "common") { G.oops++; slip(); } sfx(LIVE.includes(s.kind) ? "nope" : "tap"); note(t(`h_${s.kind}_no`), true); } else if (r === "good") { sfx("lock"); if (right) note(t("h_good")); } board(); }
    K.changed();
  }
  const man = (id) => $$(".thief", ui.gang).find((e) => e.dataset.id === id);

  /* the show. G.at says where to pick up again if the big screen reloads. */
  const show = () => K.play(async (wait) => {
    frame(); gang(); world(); snd.playMusic("calm");
    for (;;) {
      if (G.at === "map") {
        G.phase = "intro"; world(); say(""); K.changed(); sfx("horn");
        K.show(`<div class="job2"><small>${t("h_job", { n: G.was })}</small><h2>${M().icon} ${story(M().id).n}</h2><p>${story(M().id).d}</p><ul>${M().locks.map((l, i) => `<li>${l[0]} ${esc(lockName(i))}</li>`).join("")}</ul></div>`, "mapin"); peek(...story(M().id).c[0], "hz-r"); await wait(7000); ui.cameo.innerHTML = ""; K.show(""); G.at = "lock";
      }
      if (G.at === "lock") {
        if (G.lock >= M().locks.length) return podium(true);
        G.phase = "intro"; G.step = 0; G.puz = null; G.base = G.loot; ui.cameo.innerHTML = ""; ui.plan.hidden = true; world(); say(""); K.changed(); sfx("throw");
        K.show(`<div class="banner lockin"><small>${t("h_part", { n: G.lock + 1 })}</small><h2>${lock()[0]} ${esc(lockName())}</h2></div>`, "hz-low"); const c = story(M().id).c; peek(...c[(G.lock * 2 + 1) % c.length], G.lock % 2 ? "hz-l" : "hz-r"); await wait(4600); ui.cameo.innerHTML = ""; K.show(""); G.at = "step";
      }
      if (G.at === "step") {
        const kinds = lock().slice(1);
        if (!G.puz) {
          G.phase = "intro"; world(); K.changed(); sfx("turn"); const [a, b] = task(); K.show(`<div class="job2 hz-task"><small>${nth() + 1} / 8 · ${t("h_" + kinds[G.step])}</small><h2>${esc(a)}</h2><p>${esc(b)}</p></div>`, "mapin"); await wait(5200); K.show("");
          const L = look(); G.puz = make(kinds[G.step], G.order, G.nth++, G.was - 1, ICONS, Math.random, { ...(L.set ? { set: L.set } : {}), ...(L.words ? { words: L.words[getLang()] } : {}) }); G.sid = 1 + Math.floor(Math.random() * 1e9); G.lastN = {}; G.got = {}; fb = {}; flash = ""; G.left = clockFor(kinds[G.step], G.was - 1); }
        G.phase = "play"; demo = Date.now() + 1500; world(); say(""); board(); clock(); K.changed(); cam = Date.now() + 7000; let was = -2, seenAt = Date.now();
        while (!G.puz.done) { await wait(120); const now = Date.now(), sec = Math.ceil(G.left / 1000);
          // The pictures of the memory puzzle don't use up any time, and neither does a big screen that was asleep.
          if (G.puz.kind !== "memory" || now - demo > SHOW * G.puz.seq.length) G.left -= Math.min(1000, now - seenAt);
          const x = tick(G.puz, Math.min(1000, now - seenAt)); if (x === "bad") { G.oops++; slip(); sfx("crash"); note(t(`h_${G.puz.kind}_no`), true); board(); K.changed(); } else if (x === "turn") { sfx(G.puz.kind === "drive" ? "fuse" : G.puz.go ? "turn" : "nope"); if (G.puz.kind === "drive") K.changed(); } if (LIVE.includes(G.puz.kind)) live(G.puz); seenAt = now; if (now > cam) hello(); if (Math.ceil(G.left / 1000) !== sec) { clock(); if (G.left < 15000 && G.left > 0) sfx("tick"); }
          if (G.left <= 0) { G.cops++; sfx("horn"); if (G.cops >= POLICE) { ui.time4.hidden = true; return podium(true); } G.left = clockFor(G.puz.kind, G.was - 1); note(`🚓 ${t("h_time")}`, true); clock(); board(); K.changed(); }
          if (G.puz.kind === "memory") { const i = Math.min(G.puz.seq.length, Math.floor((Date.now() - demo) / SHOW)); if (i !== was) { was = i; if (i >= 0 && i < G.puz.seq.length) sfx("tap"); board(); } } }
        ui.time4.hidden = true; app.classList.remove("hz-hurry"); ui.cameo.innerHTML = ""; flash = ""; clearTimeout(flashT); G.loot += M().pay; const last = G.step + 1 >= kinds.length; ui.cash.textContent = money(G.loot); board(); sfx(last ? "win" : "coin"); $(".todo", ui.plan).innerHTML = `<span class="good">${last ? t("h_opened", { a: esc(lockName()) }) : t("h_stepok")} +${money(M().pay)}</span>`; K.changed(); if (last) app.classList.add("party2"); await wait(last ? 3400 : 2300); app.classList.remove("party2");
        G.puz = null; G.step++; if (G.step >= kinds.length) { G.step = 0; G.lock++; G.at = G.lock < M().locks.length ? "event" : "lock"; ui.plan.hidden = true; } world();
      }
      if (G.at === "event") {
        G.phase = "play"; world(); ui.plan.hidden = true; const kind = next, now = Date.now(); next = kind === "freeze" ? "duck" : "freeze"; ev = { n: ++seq + 1000, kind, warn: now + WARN, end: kind === "freeze" ? now + WARN + HOLD : now + DUCK, ok: [], bad: [] };
        say(t(kind === "freeze" ? "h_freeze" : "h_hide")); app.classList.add("ev-" + kind); sfx("throw"); K.changed();
        while (Date.now() < ev.end + GRACE && !(kind === "duck" && G.players.every((p) => ev.ok.includes(p.id)))) await wait(120);
        const bad = kind === "freeze" ? ev.bad : G.players.filter((p) => !ev.ok.includes(p.id)).map((p) => p.id); ev = null; app.classList.remove("ev-freeze", "ev-duck"); $$(".down", app).forEach((e) => e.classList.remove("down"));
        if (!bad.length) { G.loot += M().pay; say(`${t("h_safe")} +${money(M().pay)}`); sfx("coin"); } else { say(t("h_seen", { a: K.names(bad) })); sfx("tap"); } G.at = "lock"; world(); K.changed(); await wait(2600);
      }
    }
  });
  function podium(isNew) {
    if (isNew && G.cops >= POLICE) { G.won = false; G.stars = 0; G.map = G.was; } else if (isNew) { G.won = true; G.stars = Math.max(1, stars(G.oops, steps()) - Math.max(0, G.cops - 1) - (G.again ? 1 : 0)); const b = best(); b[G.was] = Math.max(b[G.was] ?? 0, G.stars); saved.set("hcStars2", b); G.map = (G.was % MAPS.length) + 1; }
    G.phase = "podium"; if (G.won) K.crown(G.players.map((p) => p.id)); G.puz = null; ev = null; frame(); ui.place.innerHTML = place("roof"); gang(); ui.gang.hidden = true; app.classList.remove("hz-hurry"); K.changed(); snd.playMusic(false); sfx(G.won ? "win" : "crash");
    if (!G.won) { K.show(`<div class="verdict haul"><div class="rac sad4">${trio()}</div><h2>🚓 ${t("h_busted")}</h2><p class="big3">${t("h_busted2")}</p><p>${lock()[0]} ${esc(lockName())}</p><p class="sum">${money(G.loot)}</p><div class="lob-b"><button class="btn gold" data-next>${t("h_here")}</button><button class="btn" data-lob>${t("newcrew")}</button></div></div>`, "podium"); $("[data-next]").onclick = () => K.start(); $("[data-lob]").onclick = K.toLobby; return; }
    K.show(`<div class="verdict haul won"><div class="rac">${trio()}</div><h2>${t("h_win")}</h2><p class="stars3">${[1, 2, 3].map((n) => `<i class="${n <= G.stars ? "on" : ""}">★</i>`).join("")}</p><p class="sum">${money(G.loot)}</p><p>${M().prize} ${story(M().id).p}</p>
      <div class="lob-b"><button class="btn gold" data-next>${t("h_nextmap", { a: `${MAPS[G.map - 1].icon} ${story(MAPS[G.map - 1].id).n}` })}</button><button class="btn" data-again>${t("h_again")}</button><button class="btn" data-lob>${t("newcrew")}</button></div></div>`, "podium");
    $("[data-next]").onclick = () => K.start(); $("[data-again]").onclick = () => { G.map = G.was; K.start(); }; $("[data-lob]").onclick = K.toLobby;
  }
  frame(); gang(); world();
  if (G.phase === "lobby") { G.was = G.map; world(); K.lobby(); K.changed(); } else if (G.phase === "podium") podium(); else show();
}
