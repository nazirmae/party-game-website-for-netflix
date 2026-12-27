// Shared big-screen plumbing: talking to the room server, the crew, the lobby and the corner tools.
import { t, list, getLang, setLang } from "./i18n.js"; import { $, $$, api, saved, esc, sleep, stayAwake, COLORS, AVATARS, freeAv } from "./util.js";
import qrcode from "./qrcode.js"; import * as snd from "./sound.js"; import { home, launch } from "./main.js"; import { crown, crowns, swapButton, openPicker, luggage } from "./games.js";
const BOTS = ["Barnaby", "Marina", "Salty", "Coco", "Pepe", "Pearl", "Rusty"];

export function createKit(app, room, cfg) {
  const G = room.game ?? { ...{ game: 1, phase: "lobby", round: 0, players: [], gone: [] }, ...cfg.fresh, ...room.seed };
  const K = { G, slots: [], over: false, run: 0 };
  let v = Date.now(), dirty = true, busy = false, kick = [], last = 0, bad = 0;
  stayAwake();
  K.P = (id) => G.players.find((p) => p.id === id);
  K.nm = (id) => `<b style="--c:${COLORS[K.P(id).col]}">${esc(K.P(id).name)}</b>`;
  K.names = (ids) => list(ids.map(K.nm));
  K.captain = () => G.players.find((p) => !p.bot)?.id ?? null;
  K.turn = () => `${cfg.app}${G.game}-${G.phase === "lobby" ? 0 : G.phase === "podium" ? "end" : G.round}`;
  const keep = () => saved.set("gpHost", { code: room.code, gid: room.gid, key: room.key, at: room.at, app: cfg.app, game: G });
  K.changed = () => { dirty = true; keep(); tick(); };
  async function tick() {
    if (busy || K.over) return; busy = true;
    const send = dirty || Date.now() - last > 10000, kicked = kick; dirty = false; kick = [];
    try {
      const state = send && { app: cfg.app, v: ++v, lang: getLang(), phase: G.phase, turn: K.turn(), round: G.round, captain: K.captain(), min: cfg.min, gone: G.gone, ...cfg.state() };
      const r = await api("host", { code: room.code, gid: room.gid, key: room.key, ...(send ? { state } : {}), ...(kicked.length ? { kick: kicked } : {}) });
      if (K.over) return;
      if (send) last = Date.now(); if (bad >= 3) $(".neterr")?.remove(); bad = 0; K.slots = r.slots; read();
    } catch (e) {
      if (K.over) return;
      dirty ||= send; kick.push(...kicked); bad++;
      if (e.code === "no_room" || e.code === "not_host") { K.over = true; saved.set("gpHost", null); return home(); }
      if (!e.code && e.name !== "AbortError" && !(e instanceof TypeError)) console.error(e);
      if (bad === 3) app.insertAdjacentHTML("beforeend", `<p class="neterr" role="alert">${t("net")}</p>`);
    } finally { busy = false; }
    if (dirty && !bad) tick();
  }
  (async () => { await 0; while (!K.over) { await tick(); await sleep(cfg.fast?.() ? 350 : 1000); } })();
  K.admit = () => {
    let n = 0; const here = new Set(K.slots.map((s) => s.id)); G.players = G.players.filter((p) => p.bot || here.has(p.id));
    for (const s of K.slots) if (!K.P(s.id) && !G.gone.includes(s.id)) {
      if (G.players.length >= (cfg.max ?? 8)) { const b = G.players.findIndex((p) => p.bot); if (b < 0) break; G.players.splice(b, 1); }
      add({ id: s.id, slot: s.slot, name: s.name, av: s.av }); n++;
    }
    return n;
  };
  function add(p) { p.av = freeAv(p.av, G.players); G.players.push({ ...cfg.player, ...p, col: COLORS.findIndex((_, i) => !G.players.some((q) => q.col === i)) }); }
  function read() {
    if (G.phase === "lobby") { const was = G.players.length + K.captain(); if (K.admit()) snd.sfx("join"); if (was !== G.players.length + K.captain()) { K.lobby(); K.changed(); } }
    let go = false;
    for (const s of K.slots) {
      if (!K.P(s.id) || s.act?.turn !== K.turn()) continue;
      if (s.act.kind === "start") go ||= s.id === K.captain() && (G.phase === "lobby" || G.phase === "podium"); else cfg.act(s.id, s.act);
    }
    if (go) K.start();
  }
  K.tools = () => {
    app.insertAdjacentHTML("beforeend", `<div class="tools"><button data-t="sound"></button><button data-t="music"></button><button data-t="full" aria-label="${t("full_s")}" title="${t("full_s")}">⛶</button><button data-t="end" aria-label="${t("end")}" title="${t("end")}">✕</button></div><div class="corner">${esc(room.code)}</div>`);
    const label = () => { for (const [k, a, b] of [["sound", "🔊", "🔇"], ["music", "🎵", "🚫"]]) { const e = $(`[data-t=${k}]`); e.textContent = snd.state[k] ? a : b; e.title = t(k); e.setAttribute("aria-label", t(k)); e.setAttribute("aria-pressed", snd.state[k]); } };
    label();
    $$("[data-t]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.t; snd.unlock();
      if (k === "full") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
      else if (k === "end") { if (G.phase === "lobby") { K.over = true; snd.playMusic(false); saved.set("gpHost", null); home(); } else K.toLobby(); }
      else { snd.toggle(k); label(); snd.playMusic(true); }
    }));
  };
  K.show = (html, cls = "") => { const o = $(".overlay", app); o.hidden = !html; o.className = "overlay " + cls; o.innerHTML = html; if (cls === "podium") $(".lob-b", o)?.insertAdjacentHTML("beforeend", swapButton()); const s = $("[data-swap]", o); if (s) s.onclick = K.swap; };
  // The old game must have said its last word before the new one speaks, or phones could flash back.
  K.swap = () => { snd.unlock(); openPicker(app, G, cfg.app, async (to) => { K.over = true; K.run++; snd.playMusic(false); while (busy) await sleep(40); launch(to, luggage(room, G)); }); };
  K.crown = (ids) => crown(G, ids);
  K.lobby = () => {
    const q = qrcode(0, "M"); q.addData(`${location.origin}/?room=${room.code}`); q.make();
    const n = q.getModuleCount(), few = G.players.length < cfg.min; let d = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    K.show(`<div class="lob-l"><h1>${t(cfg.app)}</h1><ol>${cfg.how.map((h) => `<li>${t(h)}</li>`).join("")}</ol>
      <div class="crew">${G.players.length ? G.players.map((p) => `<button data-kick="${esc(p.id)}" style="--c:${COLORS[p.col]}" title="${t("kick")}"><span>${esc(p.av)}</span>${crowns(G, p.id)}${esc(p.name)}</button>`).join("") : `<p>${t("waiting")}</p>`}</div>
      <div class="lob-b"><button class="btn gold" data-start ${few ? "disabled" : ""}>${few ? t(cfg.min - G.players.length > 1 ? "missing" : "missing1", { n: cfg.min - G.players.length }) : t("play")}</button>${cfg.noBots ? "" : `<button class="btn" data-bot ${G.players.length > 7 ? "disabled" : ""}>${t("addbot")}</button>`}${swapButton()}</div></div>
      <div class="lob-r"><svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="${t("scan")}"><path d="${d}"/></svg><p>${t("scan")}<br>${t("or")} <b>${esc(location.host)}</b></p><div class="code">${esc(room.code)}</div>
      <div class="opts">${t(cfg.option.label) ? `<span>${t(cfg.option.label)}</span>` : ""}${cfg.option.values.map((r) => `<button data-r="${r}" aria-pressed="${G[cfg.option.key] === r}">${cfg.option.show?.(r) ?? r}</button>`).join("")}<button data-lang>${t("lang")}</button></div></div>`, "lobby");
    $("[data-start]").onclick = () => { snd.unlock(); K.start(); };
    if (!cfg.noBots) $("[data-bot]").onclick = () => { snd.unlock(); const used = G.players.map((p) => p.name);
      add({ id: "bot" + Math.random().toString(36).slice(2, 9).padEnd(7, "0"), bot: true, name: BOTS.find((b) => !used.includes(b)), av: AVATARS.find((a) => !G.players.some((p) => p.av === a)) }); snd.sfx("join"); K.lobby(); K.changed(); };
    $$("[data-kick]").forEach((b) => (b.onclick = () => { const p = K.P(b.dataset.kick); if (!p.bot) { kick.push(p.slot); G.gone.push(p.id); } G.players = G.players.filter((x) => x !== p); K.lobby(); K.changed(); }));
    $$("[data-r]").forEach((b) => (b.onclick = () => { G[cfg.option.key] = +b.dataset.r; cfg.picked?.(); K.lobby(); K.changed(); }));
    $("[data-lang]").onclick = () => { setLang(getLang() === "en" ? "es" : "en"); cfg.frame(); K.lobby(); K.changed(); };
  };
  K.toLobby = () => { K.run++; if (G.phase !== "lobby") G.game++; G.phase = "lobby"; G.round = 0; snd.playMusic(false); cfg.frame(); K.lobby(); K.changed(); };
  K.start = () => {
    if (G.phase !== "lobby" && G.phase !== "podium") return;
    if (G.phase === "podium") { G.game++; K.admit(); }
    if (G.players.length < cfg.min) return K.toLobby();
    cfg.begin();
  };
  // Runs one async show; anything that starts a new one (or leaves) quietly stops the old one at its next wait.
  K.play = async (fn) => {
    const me = ++K.run, wait = async (ms) => { await sleep(ms); if (me !== K.run || K.over) throw "stop"; };
    try { await fn(wait); } catch (e) { if (e !== "stop") throw e; }
  };
  const mid = (el) => { const a = el.getBoundingClientRect(), b = app.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; };
  K.mid = mid;
  return K;
}
