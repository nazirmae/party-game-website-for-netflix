import { t, list, setLang, getLang } from "./i18n.js"; import { $, $$, api, saved, esc, sleep, stayAwake, COLORS, AVATARS, freeAv } from "./util.js";
import { ship, chest, scene, frontWave } from "./art.js"; import qrcode from "./qrcode.js"; import * as snd from "./sound.js";
import { planTwists, makeChests, resolve, botPick, validPick, RAIDS, GUARDS } from "./rules.js";
import { home, launch } from "./main.js"; import { crown, crowns, swapButton, openPicker, luggage } from "./games.js";
const { sfx } = snd, PICK = 25000, GRACE = 2500, BOTS = ["Barnaby", "Marina", "Salty", "Coco", "Pepe", "Pearl", "Rusty"];

export function runHost(app, room) {
  const G = room.game ?? { ...{ game: 1, phase: "lobby", round: 0, rounds: 8, players: [], twists: [], chests: [], picks: {}, gone: [] }, ...room.seed };
  let v = Date.now(), dirty = true, busy = false, slots = [], kick = [], end = 0, over = false, last = 0, bad = 0, run = 0, startAsked = false;
  stayAwake();
  const turn = () => `${G.game}-${G.phase === "lobby" ? 0 : G.phase === "podium" ? "end" : G.round}`;
  const P = (id) => G.players.find((p) => p.id === id), nm = (id) => `<b style="--c:${COLORS[P(id).col]}">${esc(P(id).name)}</b>`;
  const twist = () => G.twists[G.round - 1] ?? "calm", captain = () => G.players.find((p) => !p.bot)?.id ?? null;
  const keep = () => saved.set("gpHost", { code: room.code, gid: room.gid, key: room.key, at: room.at, app: "pirates", game: G });
  function publicState() {
    const hide = G.phase === "reveal";
    return { app: "pirates", v: ++v, lang: getLang(), phase: G.phase, turn: turn(), round: G.round, rounds: G.rounds, twist: twist(), time: PICK, left: Math.max(0, end - Date.now()), captain: captain(), gone: G.gone,
      chests: G.phase === "pick" ? G.chests.map((c) => ({ v: c.fog ? null : c.v })) : [], locked: Object.keys(G.picks),
      players: G.players.map((p) => ({ id: p.id, name: p.name, av: p.av, col: p.col, gold: hide ? p.was : p.gold, delta: p.gold - p.was, raids: p.raids, guards: p.guards })) };
  }
  const changed = () => { dirty = true; keep(); tick(); };
  async function tick() {
    if (busy || over) return; busy = true;
    const send = dirty || Date.now() - last > 10000, kicked = kick; dirty = false; kick = [];
    try {
      const r = await api("host", { code: room.code, gid: room.gid, key: room.key, ...(send ? { state: publicState() } : {}), ...(kicked.length ? { kick: kicked } : {}) });
      if (send) last = Date.now(); if (bad >= 3) $(".neterr")?.remove(); bad = 0; slots = r.slots; if (!over) read();
    } catch (e) {
      dirty ||= send; kick.push(...kicked); bad++;
      if (e.code === "no_room" || e.code === "not_host") { over = true; saved.set("gpHost", null); return home(); }
      if (bad === 3) app.insertAdjacentHTML("beforeend", `<p class="neterr" role="alert">${t("net")}</p>`);
    }
    busy = false; if (dirty && !over) tick();
  }
  const timer = setInterval(() => (over ? clearInterval(timer) : tick()), 1000);

  function admit() {
    let n = 0; const here = new Set(slots.map((s) => s.id));
    G.players = G.players.filter((p) => p.bot || here.has(p.id));
    for (const s of slots) if (!P(s.id) && !G.gone.includes(s.id)) {
      if (G.players.length >= 8) { const b = G.players.findIndex((p) => p.bot); if (b < 0) break; G.players.splice(b, 1); }
      add({ id: s.id, slot: s.slot, name: s.name, av: s.av }); n++;
    }
    return n;
  }
  function add(p) { p.av = freeAv(p.av, G.players); const col = COLORS.findIndex((_, i) => !G.players.some((q) => q.col === i)); G.players.push({ gold: 0, was: 0, raids: RAIDS, guards: GUARDS, ...p, col }); }
  function read() {
    if (G.phase === "lobby") {
      const before = G.players.length + captain(); if (admit()) sfx("join");
      if (before !== G.players.length + captain()) { drawLobby(); changed(); }
    }
    for (const s of slots) {
      if (!P(s.id) || s.act?.turn !== turn()) continue;
      if (s.act.kind === "start" && s.id === captain() && (G.phase === "lobby" || G.phase === "podium")) startAsked = true;
      if (G.phase === "pick" && !G.picks[s.id] && validPick(P(s.id), s.act, G.players, G.chests)) { G.picks[s.id] = { kind: s.act.kind, to: s.act.to }; sfx("lock"); mark(s.id); changed(); }
    }
    if (startAsked) { startAsked = false; start(); }
  }

  /* ---------- drawing ---------- */
  const ui = {};
  function frame() {
    app.className = "stage"; app.innerHTML = `${scene()}<div class="top"><div class="isl"></div><div class="caption" aria-live="polite"></div><div class="clock" hidden></div></div>
    <div class="chests"></div><div class="fleet"></div>${frontWave()}<div class="fx"></div><div class="overlay" hidden></div>
    <div class="tools"><button data-t="sound"></button><button data-t="music"></button><button data-t="full" aria-label="${t("full_s")}" title="${t("full_s")}">⛶</button><button data-t="end" aria-label="${t("end")}" title="${t("end")}">✕</button></div><div class="corner">${esc(room.code)}</div>`;
    for (const k of ["isl", "caption", "clock", "chests", "fleet", "fx", "overlay"]) ui[k] = $("." + k, app);
    const label = () => { for (const [k, a, b] of [["sound", "🔊", "🔇"], ["music", "🎵", "🚫"]]) { const e = $(`[data-t=${k}]`); e.textContent = snd.state[k] ? a : b; e.title = t(k); e.setAttribute("aria-label", t(k)); e.setAttribute("aria-pressed", snd.state[k]); } };
    label();
    $$("[data-t]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.t; snd.unlock();
      if (k === "full") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
      else if (k === "end") { if (G.phase === "lobby") { over = true; snd.playMusic(false); saved.set("gpHost", null); home(); } else toLobby(); }
      else { snd.toggle(k); label(); snd.playMusic(true); }
    }));
  }
  const show = (html, cls = "") => { ui.overlay.hidden = !html; ui.overlay.className = "overlay " + cls; ui.overlay.innerHTML = html; const s = $("[data-swap]", ui.overlay); if (s) s.onclick = swap; };
  const swap = () => { snd.unlock(); openPicker(app, G, "pirates", async (to) => { over = true; run++; snd.playMusic(false); while (busy) await sleep(40); launch(to, luggage(room, G)); }); };
  const say = (html) => { ui.caption.innerHTML = html ? `<p>${html}</p>` : ""; };
  function drawFleet() {
    const top = Math.max(...G.players.map((p) => p.was));
    ui.fleet.className = "fleet n" + G.players.length;
    ui.fleet.innerHTML = G.players.map((p, i) => `<div class="boat" data-id="${esc(p.id)}" style="--c:${COLORS[p.col]};--d:${-i * 0.7}s"><div class="bob">${top > 0 && p.was === top ? `<i class="crown">👑</i>` : ""}<i class="mark">✔</i>${ship(COLORS[p.col], esc(p.av))}</div><div class="plate"><span>${esc(p.name)}</span><b>${p.was}</b></div></div>`).join("");
  }
  const boat = (id) => $$(".boat", ui.fleet).find((b) => b.dataset.id === id), mark = (id) => boat(id)?.classList.add("in");
  const drawChests = () => { ui.chests.innerHTML = G.chests.map((c, i) => `<div class="chest ${c.fog ? "fog" : ""}" style="--i:${i}"><div class="who"></div>${chest()}<b class="val">${c.fog ? "?" : c.v}</b><small>${i + 1}</small></div>`).join(""); };
  function drawLobby() {
    const url = `${location.origin}/?room=${room.code}`, q = qrcode(0, "M"); q.addData(url); q.make();
    const n = q.getModuleCount(); let d = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    show(`<div class="lob-l"><h1>${t("pirates")}</h1><ol>${[1, 2, 3, 4].map((i) => `<li>${t("how" + i)}</li>`).join("")}</ol>
      <div class="crew">${G.players.length ? G.players.map((p) => `<button data-kick="${esc(p.id)}" style="--c:${COLORS[p.col]}" title="${t("kick")}"><span>${esc(p.av)}</span>${crowns(G, p.id)}${esc(p.name)}</button>`).join("") : `<p>${t("waiting")}</p>`}</div>
      <div class="lob-b"><button class="btn gold" data-start ${G.players.length < 2 ? "disabled" : ""}>${G.players.length < 2 ? t(G.players.length ? "missing1" : "missing", { n: 2 }) : t("ready")}</button><button class="btn" data-bot ${G.players.length > 7 ? "disabled" : ""}>${t("addbot")}</button>${swapButton()}</div></div>
      <div class="lob-r"><svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="${t("scan")}"><path d="${d}"/></svg><p>${t("scan")}<br>${t("or")} <b>${esc(location.host)}</b></p><div class="code">${esc(room.code)}</div>
      <div class="opts"><span>${t("rounds")}</span>${[5, 8, 10].map((r) => `<button data-r="${r}" aria-pressed="${G.rounds === r}">${r}</button>`).join("")}<button data-lang>${t("lang")}</button></div></div>`, "lobby");
    $("[data-start]").onclick = () => { snd.unlock(); start(); };
    $("[data-bot]").onclick = () => { snd.unlock(); const used = G.players.map((p) => p.name), name = BOTS.find((b) => !used.includes(b)), av = AVATARS.find((a) => !G.players.some((p) => p.av === a));
      add({ id: "bot" + Math.random().toString(36).slice(2, 9), bot: true, name, av }); sfx("join"); drawLobby(); changed(); };
    $$("[data-kick]").forEach((b) => (b.onclick = () => { const p = P(b.dataset.kick); if (!p.bot) { kick.push(p.slot); G.gone.push(p.id); } G.players = G.players.filter((x) => x !== p); drawLobby(); changed(); }));
    $$("[data-r]").forEach((b) => (b.onclick = () => { G.rounds = +b.dataset.r; drawLobby(); changed(); }));
    $("[data-lang]").onclick = () => { setLang(getLang() === "en" ? "es" : "en"); frame(); drawLobby(); changed(); };
  }

  /* ---------- the voyage ---------- */
  function toLobby() { run++; if (G.phase !== "lobby") G.game++; Object.assign(G, { phase: "lobby", round: 0, chests: [], picks: {} }); G.players.forEach((p) => (p.gold = p.was = 0)); frame(); drawLobby(); changed(); }
  function start() {
    if (G.phase !== "lobby" && G.phase !== "podium") return;
    if (G.phase === "podium") { G.game++; admit(); }
    if (G.players.length < 2) { G.phase = "lobby"; return toLobby(); }
    G.players.forEach((p) => Object.assign(p, { gold: 0, was: 0, raids: RAIDS, guards: GUARDS })); G.twists = planTwists(G.rounds); G.round = 0;
    voyage();
  }
  async function voyage(resume) {
    const me = ++run, wait = async (ms) => { await sleep(ms); if (me !== run || over) throw "stop"; };
    try {
      frame(); snd.playMusic("pirates"); let skip = resume;
      while (skip || G.round < G.rounds) {
        if (!skip) { G.round++; G.chests = makeChests(G.players.length, twist()); G.picks = {}; G.players.forEach((p) => (p.was = p.gold)); G.phase = "intro"; }
        ui.isl.textContent = G.round === G.rounds ? t("last") : t("island", { a: G.round, b: G.rounds }); drawFleet();
        if (G.phase === "intro") {
          ui.chests.innerHTML = ""; say(""); changed(); sfx("horn");
          show(`<div class="banner ${twist()}"><small>${ui.isl.textContent}</small><h2>${t(twist())}</h2><p>${t(twist() + "_d")}</p></div>`, "intro"); await wait(4200); show(""); G.phase = "pick";
        }
        if (G.phase === "pick") { drawChests(); Object.keys(G.picks).forEach(mark); await picking(wait); }
        if (G.phase === "reveal" && G.res) await reveal(wait);
        G.phase = "standings"; G.res = null; skip = false; changed(); say("");
        if (G.round < G.rounds) { standings(); await wait(5500); show(""); }
      }
      podium();
    } catch (e) { if (e !== "stop") throw e; }
  }
  async function picking(wait) {
    end = Date.now() + PICK; say(t("pickcap")); changed(); ui.clock.hidden = false; let sec = 99;
    const bots = G.players.filter((p) => p.bot).map((p) => ({ p, at: Date.now() + 2500 + Math.random() * 7000 }));
    while (Date.now() < end + GRACE && Object.keys(G.picks).length < G.players.length) {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (s !== sec) { sec = s; ui.clock.textContent = s; ui.clock.classList.toggle("hot", s <= 5); if (s <= 5 && s) sfx("tick"); }
      for (const b of bots) if (!G.picks[b.p.id] && Date.now() > b.at) { G.picks[b.p.id] = botPick(b.p, G.players, G.chests, twist(), G.round); mark(b.p.id); sfx("lock"); changed(); }
      await wait(200);
    }
    ui.clock.hidden = true;
    const r = resolve(G.players, G.chests, G.picks, twist());
    G.players.forEach((p) => { p.was = p.gold; p.gold = r.gold[p.id]; const k = G.picks[p.id]?.kind; if (k === "raid") p.raids--; if (k === "guard") p.guards--; });
    G.res = r; G.phase = "reveal"; changed();
  }
  const mid = (el) => { const a = el.getBoundingClientRect(), b = app.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; };
  function fly(from, to, html, cls, ms) {
    const [x, y] = mid(from), [X, Y] = mid(to), e = document.createElement("div"); e.className = cls; e.innerHTML = html; ui.fx.append(e);
    return e.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 60}px) translate(-50%,-50%)` }, { transform: `translate(${X}px,${Y}px) translate(-50%,-50%)` }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished.then(() => e.remove());
  }
  const bump = (id, d) => {
    const b = boat(id), n = $(".plate b", b), from = +n.textContent, t0 = performance.now(); b.insertAdjacentHTML("beforeend", `<i class="pop ${d < 0 ? "minus" : ""}">${d < 0 ? "−" : "+"}${Math.abs(d)}</i>`); const pop = b.lastChild; setTimeout(() => pop.remove(), 1600);
    (function f(now) { const k = Math.min(1, Math.max(0, now - t0) / 600); n.textContent = Math.round(from + d * k); if (k < 1) requestAnimationFrame(f); })(t0);
  };
  const coins = (from, to, n = 7) => { for (let i = 0; i < n; i++) setTimeout(() => ui.fx.isConnected && fly(from, to, "", "coin", 550), i * 60); };
  async function reveal(wait) {
    const { events, asleep } = G.res, cards = $$(".chest", ui.chests); say(t("reveal")); sfx("horn"); await wait(900);
    G.players.forEach((p) => { const k = G.picks[p.id]; if (k?.kind !== "chest" || asleep.includes(p.id)) return; const c = cards[+k.to];
      fly($(".ship", boat(p.id)), c, `<span class="tok" style="--c:${COLORS[p.col]}">${esc(p.av)}</span>`, "flyer", 900).then(() => $(".who", c).insertAdjacentHTML("beforeend", `<span class="tok" style="--c:${COLORS[p.col]}">${esc(p.av)}</span>`)); });
    await wait(1500);
    cards.forEach((c, i) => { if (!events.some((e) => e.chest === i)) c.classList.add("dim"); });
    if (!events.length) { say(t("nobody")); await wait(1800); }
    for (const e of events) {
      const who = list(e.who.map(nm)), n = Math.abs(e.deltas[0]?.[1] ?? 0);
      if (e.chest != null) {
        const c = cards[e.chest]; c.classList.add("now"); $(".val", c).textContent = G.chests[e.chest].v; await wait(650);
        if (e.t === "take" || e.t === "split") { c.classList.add("open"); sfx(e.t === "take" ? "coin" : "split"); say(t(e.t, { a: who, n })); e.deltas.forEach(([id, d]) => { coins(c, $(".ship", boat(id))); setTimeout(() => boat(id) && bump(id, d), 450); }); }
        if (e.t === "clash") { c.classList.add("clash"); sfx("crash"); say(t("clash", { a: who })); }
        if (e.t === "curse") { c.classList.add("cursed"); sfx("curse"); say(t(e.who.length > 1 ? "cursed_many" : "cursed", { a: who, n: e.who.length > 1 ? G.chests[e.chest].v : n })); e.deltas.forEach(([id, d]) => bump(id, d)); }
        await wait(2000); c.classList.remove("now"); c.classList.add("done");
      } else {
        const T = boat(e.target), b = nm(e.target);
        if (e.t !== "guard") { e.who.forEach((id) => fly($(".ship", boat(id)), $(".ship", T), "", "ball", 650)); sfx("boom"); await wait(650); }
        T.classList.add(e.t === "raid" ? "hit" : e.t === "tangle" ? "hit" : "shield");
        if (e.t === "blocked") sfx("block"); if (e.t === "raid") { sfx("coin"); coins($(".ship", T), $(".ship", boat(e.who[0]))); }
        say(t(e.t === "raid" && !n ? "raid0" : e.t === "tangle" && e.who.length > 2 ? "tangle_many" : e.t, { a: who, b, n: e.t === "blocked" && e.who.length > 1 ? 40 : n }));
        e.deltas.forEach(([id, d]) => d && bump(id, d)); await wait(2300); T.classList.remove("hit", "shield");
      }
    }
    if (asleep.length) { say(t("asleep", { a: list(asleep.map(nm)) })); await wait(1500); }
  }
  const ranked = () => [...G.players].sort((a, b) => b.gold - a.gold), place = (p) => 1 + G.players.filter((q) => q.gold > p.gold).length;
  function standings() {
    const max = Math.max(1, ...G.players.map((p) => p.gold));
    show(`<div class="board"><h2>${t("standings")}</h2>${ranked().map((p, i) => { const d = p.gold - p.was; return `<div class="row" style="--c:${COLORS[p.col]};--i:${i}"><em>${place(p)}</em><span>${esc(p.av)} ${esc(p.name)}</span><i><u style="width:${(p.gold / max) * 100}%"></u></i><b>${p.gold}</b><small class="${d < 0 ? "minus" : ""}">${d ? (d < 0 ? "−" : "+") + Math.abs(d) : ""}</small></div>`; }).join("")}</div>`, "stand");
  }
  function podium() {
    const r = ranked(), win = r.filter((p) => p.gold === r[0].gold); G.phase = "podium"; crown(G, win.map((p) => p.id)); changed(); snd.playMusic(false); sfx("win"); const order = [r[1], r[0], r[2]];
    ui.isl.textContent = ""; say("");
    show(`<h2>${t(win.length > 1 ? "tie" : "winner", { a: list(win.map((p) => nm(p.id))) })}</h2><div class="pod">${order.map((p, i) => p ? `<div class="step s${[2, 1, 3][i]}" style="--c:${COLORS[p.col]}">${ship(COLORS[p.col], esc(p.av))}<div><em>${place(p)}</em><b>${esc(p.name)}</b><span>${p.gold}</span></div></div>` : "").join("")}</div>
      ${r.length > 3 ? `<p class="rest">${r.slice(3).map((p) => `${place(p)}. ${esc(p.av)} ${esc(p.name)} ${p.gold}`).join(" &nbsp; ")}</p>` : ""}<div class="lob-b"><button class="btn gold" data-again>${t("again")}</button><button class="btn" data-lob>${t("newcrew")}</button>${swapButton()}</div>`, "podium");
    for (let i = 0; i < 46; i++) ui.fx.insertAdjacentHTML("beforeend", `<i class="rain" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 2.5}s"></i>`);
    $("[data-again]").onclick = () => start(); $("[data-lob]").onclick = toLobby;
  }
  frame();
  if (G.phase === "lobby") { drawLobby(); changed(); } else if (G.phase === "podium") { drawFleet(); podium(); } else voyage(true);
}
